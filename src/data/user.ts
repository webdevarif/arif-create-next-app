import { db } from "@/lib/db";
import { useSession } from "next-auth/react";

export function useCurrentUser() {
    const session = useSession();
    return session.data?.user;
}

export const getUserByEmail = async ( email: string) => {
    try{
        const user = await db.user.findUnique({ where: { email } });
        return user;
    } catch{
        return null;
    }
}

export const getUserByUsername = async ( username: string) => {
    try{
        const user = await db.user.findUnique({ where: { username } });
        return user;
    } catch{
        return null;
    }
}

export const getUserById = async (id: string) => {
    try {
        const user = await db.user.findUnique({ 
            where: { id: parseInt(id) },
            select: {
                id: true,
                first_name: true,
                last_name: true,
                username: true,
                email: true,
                is_active: true,
                is_superuser: true,
                role: true,
            }
        });
        return user;
    } catch {
        return null;
    }
};

export const getUserByUsernameOrEmail = async (identifier: string) => {
    try {
        const user = await db.user.findFirst({
            where: {
                OR: [
                    { username: identifier },
                    { email: identifier }
                ]
            }
        });
        return user;
    } catch {
        return null;
    }
}


// ROLE
export const getRoleById = async ( id: string) => {
    try{
        const role = await db.role.findUnique({ where: { id: parseInt(id) } });
        return role;
    } catch{
        return null;
    }
}

export const getRoleIdByHandle = async ( handle: string) => {
    try{
        const role = await db.role.findUnique({ where: { handle } });
        return role;
    } catch{
        return null;
    }
}


// Name First Charecter
export const getName2Character = async (id: string): Promise<string | null> => {
    try {
        const user = await db.user.findUnique({ 
            where: { id: parseInt(id) }, 
            select: { first_name: true, last_name: true } 
        });
        const firstCharFirstName = user?.first_name?.charAt(0).toUpperCase() || '';
        const firstCharLastName = user?.last_name?.charAt(0).toUpperCase() || '';
        
        return firstCharFirstName + firstCharLastName || null;
    } catch {
        return null;
    }
};

