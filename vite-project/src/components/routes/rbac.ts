// src/components/routes/rbac.ts

import { redirect } from '@tanstack/react-router'
import { userApi } from '../../utils/user'
import { UserRole } from '../../types/types'
import { RouterContext } from './routes'


export const requireRole =
    (allowedRoles: UserRole[]) =>
        async ({ context }: { context: RouterContext }) => {
            const user = await context.queryClient.ensureQueryData({
                queryKey: ['me'],
                queryFn: userApi.getCurrentUser,
            })

            console.log(user);

            if (!user) {
                throw redirect({ to: '/auth/login' })
            }

            // Backend may return numeric roles (0,1,2). Normalize here so RBAC checks work.
            const roleMap: Record<number, UserRole> = {
                0: 'Owner',
                1: 'Coach',
                2: 'Member',
            };

            let userRole: UserRole = user.role as any;
            if (typeof user.role === 'number') {
                userRole = roleMap[user.role] ?? 'Member';
                // replace on the user object so downstream code sees the string role
                ;(user as any).role = userRole;
                // eslint-disable-next-line no-console
                console.warn('[rbac] Normalized numeric role to string role:', userRole);
            }

            if (!allowedRoles.includes(userRole)) {
                const roleRedirectMap: Record<UserRole, string> = {
                    Owner: '/main/owner-stats',
                    Coach: '/main/coach-stats',
                    Member: '/main/member-stats',
                };

                const to = roleRedirectMap[userRole] ?? '/';
                throw redirect({ to });
            }

            return { user }
        }
