// roles.ts
export const ROLES = [
    {
        title: 'Administration',
        handle: 'administration',
        system: true,
        permissions: [
            { handle: 'media', can_view: true, can_edit: true, can_write: true, can_delete: true },
            { handle: 'blog', can_view: true, can_edit: true, can_write: true, can_delete: true },
            { handle: 'page', can_view: true, can_edit: true, can_write: true, can_delete: true },
            { handle: 'user', can_view: true, can_edit: true, can_write: true, can_delete: true },
        ],
    },
    {
        title: 'User',
        handle: 'user',
        system: true,
        permissions: [
            { handle: 'media', can_view: true, can_edit: true, can_write: true, can_delete: true },
            { handle: 'blog', can_view: true, can_edit: true, can_write: true, can_delete: true },
            { handle: 'page', can_view: true, can_edit: true, can_write: true, can_delete: true },
            { handle: 'user', can_view: true, can_edit: true, can_write: true, can_delete: true },
        ],
    },
];
