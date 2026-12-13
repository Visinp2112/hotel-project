import crypto from "crypto";

export type HashAlgorithm = "md5" | "bcrypt" | "argon2";

export interface PasswordHasher {
  readonly algorithm: HashAlgorithm;
  hash(plainText: string): Promise<string>;
  verify(plainText: string, storedHash: string): Promise<boolean>;
}

/**
 * MD5 password hasher using Node.js built-in crypto.
 * Note: MD5 is implemented here for academic/school demonstration requirements.
 * The PasswordHasher interface allows seamless migration to bcrypt or Argon2.
 */
export class Md5PasswordHasher implements PasswordHasher {
  readonly algorithm: HashAlgorithm = "md5";

  async hash(plainText: string): Promise<string> {
    if (!plainText) {
      throw new Error("Password cannot be empty");
    }
    return crypto.createHash("md5").update(plainText, "utf8").digest("hex");
  }

  async verify(plainText: string, storedHash: string): Promise<boolean> {
    if (!plainText || !storedHash) {
      return false;
    }

    const candidate = await this.hash(plainText);
    const normalizedStored = storedHash.startsWith("md5:")
      ? storedHash.slice(4)
      : storedHash;

    const candidateBuf = Buffer.from(candidate, "utf8");
    const storedBuf = Buffer.from(normalizedStored, "utf8");

    if (candidateBuf.length !== storedBuf.length) {
      return false;
    }

    return crypto.timingSafeEqual(candidateBuf, storedBuf);
  }
}

/**
 * Extensible password hashing service.
 * To migrate to bcrypt or Argon2 in production:
 * 1. Implement PasswordHasher for bcrypt/argon2.
 * 2. Register it in `hashers` and update `activeAlgorithm`.
 * 3. On login, detect legacy MD5 hashes and re-hash on successful verification.
 */
class PasswordHashService {
  private readonly hashers: Partial<Record<HashAlgorithm, PasswordHasher>>;
  private readonly activeAlgorithm: HashAlgorithm;

  constructor(activeAlgorithm: HashAlgorithm = "md5") {
    this.activeAlgorithm = activeAlgorithm;
    this.hashers = {
      md5: new Md5PasswordHasher(),
    };
  }

  async hashPassword(plainText: string): Promise<string> {
    const hasher = this.hashers[this.activeAlgorithm];
    if (!hasher) {
      throw new Error(`No hasher registered for algorithm: ${this.activeAlgorithm}`);
    }
    return hasher.hash(plainText);
  }

  async verifyPassword(plainText: string, storedHash: string): Promise<boolean> {
    const algorithm = this.detectAlgorithm(storedHash);
    const hasher = this.hashers[algorithm];
    if (!hasher) {
      throw new Error(`No hasher registered for stored algorithm: ${algorithm}`);
    }
    return hasher.verify(plainText, storedHash);
  }

  needsRehash(storedHash: string): boolean {
    return this.detectAlgorithm(storedHash) !== this.activeAlgorithm;
  }

  private detectAlgorithm(storedHash: string): HashAlgorithm {
    if (storedHash.startsWith("$2a$") || storedHash.startsWith("$2b$") || storedHash.startsWith("$2y$")) {
      return "bcrypt";
    }
    if (storedHash.startsWith("$argon2")) {
      return "argon2";
    }
    return "md5";
  }
}

export const passwordHashService = new PasswordHashService("md5");
