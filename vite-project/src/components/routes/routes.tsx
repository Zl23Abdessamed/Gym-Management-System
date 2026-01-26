// src/components/routes/routes.tsx

import { createRootRouteWithContext, createRoute, createRouter, redirect } from '@tanstack/react-router'
import App from '../../App'
import LandingPage from '../../pages/LandingPage'
import Signup from '../../pages/Auth/Signup'
import Signin from '../../pages/Auth/Signin'
import AuthLayout from '../Auth/AuthLayout'
import Coaches from '../../pages/Owner/Coaches'
import Products from '../../pages/Owner/Products'
import Machines from '../../pages/Owner/Machines'
import { queryClient } from '../../utils/queryClient'
import { userApi } from '../../utils/user'
import type { QueryClient } from '@tanstack/react-query'
import Members from '../../pages/Owner/Members'
import CoachPrograms from '../../pages/Coaches/CoachPrograms'
import CoachProgram from '../../pages/Coaches/CoachProgram'
import CoachStats from '../../pages/Coaches/CoachStats'
import OwnerStats from '../../pages/Owner/OwnerStats'
import MemberPrograms from '../../pages/Members/MemberPrograms'
import MemberProgram from '../../pages/Members/MemberProgram'
import MemberStats from '../../pages/Members/MemberStats'
import Scheduler from '../Programs/Scheduler'
import Attendances from '../../pages/Owner/Attendances'
import NonCheckedOutAttendances from '../../pages/Owner/NonCheckedOutAttendances'
import Payments from '../../pages/Owner/Payments'
import MemberPayments from '../../pages/Members/MemberPayments'
import MemberProducts from '../../pages/Members/MemberProducts'
import { requireRole } from './rbac'
import MainLayout from '../../pages/Main/MainLayout'

const rootRoute = createRootRouteWithContext<RouterContext>()({
  component: App,
})

export const landingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: LandingPage,
})

export const authRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'auth',
  component: AuthLayout,
})

export const registerRoute = createRoute({
  getParentRoute: () => authRoute,
  path: 'register',
  component: Signup,
})

export const loginRoute = createRoute({
  getParentRoute: () => authRoute,
  path: 'login',
  component: Signin,
})

export const protectedRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'protected',
  beforeLoad: async ({ context }) => {
    const user = await context.queryClient.ensureQueryData({
      queryKey: ['me'],
      queryFn: userApi.getCurrentUser,
    });

    if (!user) {
      throw redirect({ to: '/auth/login' });
    }

    return { user };
  },
});

// ADD COMPONENT HERE
export const mainRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/main",
  component: MainLayout,
})

// Owner Routes Parent
export const ownerRoutes = createRoute({
  getParentRoute: () => mainRoute,
  id: 'owner',
  beforeLoad: requireRole(['Owner']),
})

export const coachesRoute = createRoute({
  getParentRoute: () => ownerRoutes,
  path: "coaches",
  component: Coaches,
})

export const membersRoute = createRoute({
  getParentRoute: () => ownerRoutes,
  path: "members",
  component: Members,
})

export const productsRoute = createRoute({
  getParentRoute: () => ownerRoutes,
  path: "products",
  component: Products,
})

export const ownerStatsRoute = createRoute({
  getParentRoute: () => ownerRoutes,
  path: "owner-stats",
  component: OwnerStats,
})

export const machinesRoute = createRoute({
  getParentRoute: () => ownerRoutes,
  path: "machines",
  component: Machines,
})

export const attendancesRoute = createRoute({
  getParentRoute: () => ownerRoutes,
  path: "attendances",
  component: Attendances,
})

export const nonCheckedOutAttendancesRoute = createRoute({
  getParentRoute: () => ownerRoutes,
  path: "attendances/non-checked-out",
  component: NonCheckedOutAttendances,
})

export const paymentsRoute = createRoute({
  getParentRoute: () => ownerRoutes,
  path: "payments",
  component: Payments,
})

// Coach Routes Parent
export const coachRoutes = createRoute({
  getParentRoute: () => mainRoute,
  id: 'coach',
  beforeLoad: requireRole(['Coach']),
})

export const coachProgramsRoute = createRoute({
  getParentRoute: () => coachRoutes,
  path: "coach-program",
  component: CoachPrograms,
})

export const coachStatsRoute = createRoute({
  getParentRoute: () => coachRoutes,
  path: "coach-stats",
  component: CoachStats,
})

export const coachProgramRoute = createRoute({
  getParentRoute: () => coachRoutes,
  path: "coach-program/$programId",
  component: CoachProgram,
  parseParams: (params) => ({
    programId: params.programId as string,
  }),
})

// Member Routes Parent
export const memberRoutes = createRoute({
  getParentRoute: () => mainRoute,
  id: 'member',
  beforeLoad: requireRole(['Member']),
})

export const memberProgramsRoute = createRoute({
  getParentRoute: () => memberRoutes,
  path: "member-programs",
  component: MemberPrograms,
})

export const memberStatsRoute = createRoute({
  getParentRoute: () => memberRoutes,
  path: "member-stats",
  component: MemberStats,
})

export const memberProgramRoute = createRoute({
  getParentRoute: () => memberRoutes,
  path: "member-programs/$programId",
  component: MemberProgram,
  parseParams: (params) => ({
    programId: params.programId as string,
  }),
})

export const memberProductsRoute = createRoute({
  getParentRoute: () => memberRoutes,
  path: "member-products",
  component: MemberProducts,
})

export const memberPaymentsRoute = createRoute({
  getParentRoute: () => memberRoutes,
  path: "member-payments",
  component: MemberPayments,
})

// Test route - accessible by all authenticated users
export const testRoute = createRoute({
  getParentRoute: () => mainRoute,
  path: "test",
  component: Scheduler,
})


export const routeTree = rootRoute.addChildren([
  landingRoute,
  authRoute.addChildren([registerRoute, loginRoute]),
  protectedRoute.addChildren([
    mainRoute.addChildren([
      ownerRoutes.addChildren([
        coachesRoute,
        membersRoute,
        productsRoute,
        machinesRoute,
        ownerStatsRoute,
        attendancesRoute,
        nonCheckedOutAttendancesRoute,
        paymentsRoute,
      ]),
      coachRoutes.addChildren([
        coachProgramsRoute,
        coachStatsRoute,
        coachProgramRoute,
      ]),
      memberRoutes.addChildren([
        memberProgramsRoute,
        memberStatsRoute,
        memberProgramRoute,
        memberProductsRoute,
        memberPaymentsRoute,
      ]),
      testRoute,
    ]),
  ]),
]);


export const router = createRouter({
  routeTree,
  context: {
    queryClient,
  },
})

export interface RouterContext {
  queryClient: QueryClient;
}

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}