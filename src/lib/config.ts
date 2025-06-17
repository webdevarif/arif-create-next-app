import { getRoleIdByHandle } from "@/data/user";
import { db } from "@/lib/db";


class Config{

    static getName2Character = (string : string)=> {
        return string;
    }


    static getRoleIdByHandle = async (handle: string) => {
        // Attempt to find the role by its handle
        let role = await db.role.findUnique({ where: { handle } });

        // If the role does not exist, create it with the provided data
        if (!role) {
            role = await db.role.create({
                data: {
                    title: 'User', // You may want to adjust this if different titles are needed
                    handle: handle,
                    system: true,
                    permissions: {
                        create: [
                            { handle: 'media', can_view: true, can_edit: true, can_write: true, can_delete: true },
                            { handle: 'blog', can_view: true, can_edit: true, can_write: true, can_delete: true },
                            { handle: 'page', can_view: true, can_edit: true, can_write: true, can_delete: true },
                            { handle: handle, can_view: true, can_edit: false, can_write: false, can_delete: false },
                        ],
                    },
                },
            });
        }
        return role.id;
    }
}

export default Config;