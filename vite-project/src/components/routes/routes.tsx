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

export const mainRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/main",
})


// owner routes
export const coachesRoute = createRoute({
  getParentRoute: () => mainRoute,
  path: "coaches",
  component: Coaches,
})

export const membersRoute = createRoute({
  getParentRoute: () => mainRoute,
  path: "members",
  component: Members,
})

export const productsRoute = createRoute({
  getParentRoute: () => mainRoute,
  path: "products",
  component: Products,
})

export const ownerStatsRoute = createRoute({
  getParentRoute: () => mainRoute,
  path: "owner-stats",
  component: OwnerStats,
})

export const machinesRoute = createRoute({
  getParentRoute: () => mainRoute,
  path: "machines",
  component: Machines,
})

export const attendancesRoute = createRoute({
  getParentRoute: () => mainRoute,
  path: "attendances",
  component: Attendances,
})

export const nonCheckedOutAttendancesRoute = createRoute({
  getParentRoute: () => mainRoute,
  path: "attendances/non-checked-out",
  component: NonCheckedOutAttendances,
})

export const paymentsRoute = createRoute({
  getParentRoute: () => mainRoute,
  path: "payments",
  component: Payments,
})

// coaches routes

export const coachProgramsRoute = createRoute({
  getParentRoute: () => mainRoute,
  path: "coach-program",
  component: CoachPrograms,
})

export const coachStatsRoute = createRoute({
  getParentRoute: () => mainRoute,
  path: "coach-stats",
  component: CoachStats,
})

export const coachProgramRoute = createRoute({
  getParentRoute: () => mainRoute,
  path: "coach-program/$programId",
  component: CoachProgram,
  parseParams: (params) => ({
    programId: params.programId as string,
  }),
})


// members routes

export const memberProgramsRoute = createRoute({
  getParentRoute: () => mainRoute,
  path: "member-programs",
  component: MemberPrograms,
})

export const memberStatsRoute = createRoute({
  getParentRoute: () => mainRoute,
  path: "member-stats",
  component: MemberStats,
})

export const memberProgramRoute = createRoute({
  getParentRoute: () => mainRoute,
  path: "member-programs/$programId",
  component: MemberProgram,
  parseParams: (params) => ({
    programId: params.programId as string,
  }),
})

export const memberProductsRoute = createRoute({
  getParentRoute: () => mainRoute,
  path: "member-products",
  component: MemberProducts,
})


export const memberPaymentsRoute = createRoute({
  getParentRoute: () => mainRoute,
  path: "member-payments",
  component: MemberPayments,
})

export const testRoute = createRoute({
  getParentRoute: () => mainRoute,
  path: "test",
  component: Scheduler,
})


export const routeTree = rootRoute.addChildren([
  landingRoute,
  authRoute.addChildren([registerRoute, loginRoute]),
  protectedRoute.addChildren([
    mainRoute.addChildren([coachesRoute, membersRoute, productsRoute, machinesRoute, ownerStatsRoute, coachStatsRoute, memberStatsRoute, coachProgramsRoute, coachProgramRoute, memberProgramsRoute, memberProgramRoute, memberProductsRoute, attendancesRoute, nonCheckedOutAttendancesRoute, paymentsRoute, memberPaymentsRoute, testRoute]),
  ]),
]);


export const router = createRouter({
  routeTree,
  context: {
    queryClient,
  },
})

interface RouterContext {
  queryClient: QueryClient;
}

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
