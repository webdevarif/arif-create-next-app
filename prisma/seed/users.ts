export const USERS = [
    {
        first_name: 'Arif',
        last_name: 'Hossin',
        username: 'webdevarif',
        email: 'arifcpam@gmail.com',
        password: 'Dhaka1230',
        phone: '+8801234567890',
        role: {
            title: 'Administration',
            handle: 'administration',
            permissions: [
                { handle: 'dashboard', can_view: true, can_edit: true, can_write: true, can_delete: true },
                { handle: 'media', can_view: true, can_edit: true, can_write: true, can_delete: true },
                { handle: 'blog', can_view: true, can_edit: true, can_write: true, can_delete: true },
                { handle: 'page', can_view: true, can_edit: true, can_write: true, can_delete: true },
                { handle: 'user', can_view: true, can_edit: true, can_write: true, can_delete: true },
            ],
        },
    },
];
