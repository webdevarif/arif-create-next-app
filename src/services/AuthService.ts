import { UserData } from "@/types/authTypes";
import { db as database, db } from "@/lib/db";
import bcrypt from "bcryptjs";
import { User } from "@prisma/client";

/**
 * User Class - OOP Style
 */
export class AuthService {
    private data: UserData;
    private readonly saltRounds = 10;
  
    constructor(data: UserData) {
      this.data = {
        is_active: true,
        is_superuser: false,
        role: "user",
        plan: "Free",
        created_at: new Date(),
        updated_at: new Date(),
        ...data
      };
    }
  
    // Getters
    get id(): number | undefined { return this.data.id; }
    get firstName(): string { return this.data.first_name; }
    get lastName(): string | undefined { return this.data.last_name; }
    get username(): string { return this.data.username; }
    get email(): string { return this.data.email; }
    get phone(): string | undefined { return this.data.phone; }
    get password(): string | undefined { return this.data.password; }
    get isActive(): boolean { return this.data.is_active || false; }
    get isSuperuser(): boolean { return this.data.is_superuser || false; }
    get role(): string { return this.data.role || "user"; }
    get plan(): string { return this.data.plan || "Free"; }
  
    // Business logic methods
    getFullName(): string {
      return this.data.last_name 
        ? `${this.data.first_name} ${this.data.last_name}`
        : this.data.first_name;
    }
  
    getInitials(): string {
      const firstInitial = this.data.first_name.charAt(0).toUpperCase();
      const lastInitial = this.data.last_name?.charAt(0).toUpperCase() || '';
      return firstInitial + lastInitial;
    }
  
    isAdmin(): boolean {
      return this.data.role === "admin" || this.data.is_superuser === true;
    }
  
    // Data transformation
    toDatabaseFormat(): any {
      return {
        ...this.data,
        updated_at: new Date()
      };
    }
  
    toPublicFormat(): any {
      const { password, ...publicData } = this.data;
      return publicData;
    }
  
    // Static factory methods
    static fromDatabase(data: any): AuthService {
      return new AuthService(data);
    }
  
    static create(data: UserData): AuthService {
      return new AuthService(data);
    }

    // Check if user exists
    async userExists(email: string, username: string, phone: string): Promise<UserData | null> {
        const user = await database.user.findFirst({
            where: {
              OR: [
                { email: email },
                { username: username },
                { phone: phone }
              ]
            }
          });
        return user ? AuthService.fromDatabase(user).toPublicFormat() : null;
    }


    // Create user
    async createUser(data: UserData): Promise<User> {
        const hashedPassword = await this.hashPassword(data.password || "");
        const user = await database.user.create({
            data: {
              first_name: data.first_name,
              last_name: data.last_name,
              username: data.username,
              email: data.email,
              password: hashedPassword,
              phone: data.phone || "",
              is_active: true,
              is_superuser: false,
              role: "user",
              plan: "Free",
            }
        });
        return user;
    }

    // verify User
    async verifyUser(id: number): Promise<boolean> {
        await database.user.update({
            where: { id: id },
            data: { emailVerified: new Date() }
        });
        return true;
    }
    
    // get User by username or email
    async getUserByUsernameOrEmail(username: string): Promise<User | null> {
        const user = await database.user.findFirst({
            where: {
                OR: [
                    { email: username },
                    { username: username }
                ]
            }
        });
        return user;
    }

    // get User by id
    async getUserById(id: number): Promise<User | null> {
        const user = await database.user.findUnique({
            where: { id }
        });
        return user;
    }
    
    /**
     * Get user by username or email (with password for auth)
     */
    async getUserByIdentifier(identifier: string): Promise<User | null> {
        try {
        const user = await database.user.findFirst({
            where: {
            OR: [
                { email: identifier },
                { phone: identifier },
                { username: identifier }
            ]
            }
        });
        return user; // Return raw user data with password
        } catch (error) {
        console.error("[USER_OPERATIONS] Get user by username or email error:", error);
        return null;
        }
    }

    // Hash password
    async hashPassword(password: string): Promise<string> {
        return await bcrypt.hash(password, this.saltRounds);
    }

    // Compare password
    async comparePassword(password: string, hashedPassword: string): Promise<boolean> {
        try {
            return await bcrypt.compare(password, hashedPassword);
        } catch (error) {
            console.error("[AUTH_SERVICE] Error comparing passwords:", error);
            return false;
        }
    }
  }
  