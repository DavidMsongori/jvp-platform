import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

/* ==========================================
   ROUTE GUARDS
========================================== */

import ProtectedRoute from "./ProtectedRoute";
import PermissionRoute from "./PermissionRoute";

import { PERMISSIONS } from "../utils/permissions";

/* ==========================================
   PUBLIC WEBSITE
========================================== */

const Home = lazy(() => import("../pages/Home"));
const About = lazy(() => import("../pages/about/About"));
const Programs = lazy(() => import("../pages/programs/Programs"));
const Events = lazy(() => import("../pages/events/Events"));
const Event = lazy(() => import("../pages/events/Event"));
const News = lazy(() => import("../pages/news/News"));
const NewsArticle = lazy(() => import("../pages/news/NewsArticle"));
const Membership = lazy(() => import("../pages/membership/Membership"));
const Summit = lazy(() => import("../pages/summit/SummitPage"));
const SummitRegistration = lazy(() => import("../pages/summit/SummitRegistration"));
const SummitTicketLookup = lazy(() => import("../pages/summit/SummitTicketLookup"));
const SummitVerifyTicket = lazy(() => import("../pages/summit/SummitVerifyTicket"));
const SummitPlanningCommittee = lazy(() => import("../pages/summit/SummitPlanningCommittee"));
const ExhibitorRegistration = lazy(() => import("../pages/summit/ExhibitorRegistration"));
const SummitGuests = lazy(() => import("../pages/summit/SummitGuests"));
const SummitPosterForm = lazy(() => import("../pages/summit-poster/SummitPosterForm"));
const SummitPosterStatus = lazy(() => import("../pages/summit-poster/SummitPosterStatus"));
const Contact = lazy(() => import("../pages/contact/Contact"));
const Leadership = lazy(() => import("../pages/leadership/Leadership"));
const AdvisorsDirectory = lazy(() => import("../pages/leadership/AdvisorsDirectory"));
const PresidentPage = lazy(() => import("../pages/leadership/PresidentPage"));
const DeputyPresidentPage = lazy(() => import("../pages/leadership/DeputyPresidentPage"));
const PrimeCabinetSecretaryPage = lazy(() => import("../pages/leadership/PrimeCabinetSecretaryPage"));
const AttorneyGeneralPage = lazy(() => import("../pages/leadership/AttorneyGeneralPage"));
const SecretaryToCabinetPage = lazy(() => import("../pages/leadership/SecretaryToCabinetPage"));
const ExecutiveTeam = lazy(() => import("../pages/leadership/ExecutiveTeam"));
const YouthAssembly = lazy(() => import("../pages/leadership/YouthAssembly"));
const CountyLeadership = lazy(() => import("../pages/leadership/CountyLeadership"));
const ProgramDetails = lazy(() => import("../pages/programs/ProgramDetails"));
const Programmes2027 = lazy(() => import("../pages/programs/Programmes2027"));

const JVPAtOne = lazy(() => import("../pages/JVPAtOne"));
const JVPAtOneReister = lazy(() => import("../pages/JVPAtOneRegister"));
const JVPAtOneLeadersRegister = lazy(() => import("../pages/JVPAtOneLeadersRegister"));
const JVPAtOneGallery = lazy(() => import("../pages/JVPAtOneGallery"));

const Awards = lazy(() => import("../pages/awards/Awards"));
const AwardVoting = lazy(() => import("../pages/awards/AwardVoting"));
const PublicAwardResults = lazy(() => import("../pages/awards/PublicAwardResults"));

/* ==========================================
   PUBLIC ELECTIONS
========================================== */

const PublicElection = lazy(() => import("../pages/elections/PublicElection"));
const ElectionDetails = lazy(() => import("../pages/elections/ElectionDetails"));

/* ==========================================
   AUTHENTICATION
========================================== */

const Login = lazy(() => import("../pages/auth/Login"));
const Register = lazy(() => import("../pages/auth/Register"));
const ActivateMembership = lazy(() => import("../pages/auth/ActivateMembership"));
const VerifyOTP = lazy(() => import("../pages/auth/VerifyOTP"));
const CreatePassword = lazy(() => import("../pages/auth/CreatePassword"));
const ForgotPassword = lazy(() => import("../pages/auth/ForgotPassword"));
const ResetPassword = lazy(() => import("../pages/auth/ResetPassword"));

/* ==========================================
   PAYMENT
========================================== */

const Payment = lazy(() => import("../pages/payment/Payment"));
const PaymentSuccess = lazy(() => import("../pages/payment/PaymentSuccess"));
const PaymentFailed = lazy(() => import("../pages/payment/PaymentFailed"));
const RenewMembership = lazy(() => import("../pages/membership/RenewMembership"));

/* ==========================================
   MEMBER LAYOUT
========================================== */

const DashboardLayout = lazy(() => import("../layouts/DashboardLayout"));

/* ==========================================
   MEMBER PAGES
========================================== */

const Dashboard = lazy(() => import("../pages/dashboard/Dashboard"));
const Profile = lazy(() => import("../pages/profile/Profile"));
const MembershipCardPage = lazy(() => import("../features/member-card/MembershipCardPage"));

const EventsDashboard = lazy(() => import("../pages/dashboard/Events"));
const EventDetails = lazy(() => import("../pages/dashboard/EventDetails"));
const ProgramsDashboard = lazy(() => import("../pages/dashboard/Programs"));
const Certificates = lazy(() => import("../pages/dashboard/Certificates"));
const Notifications = lazy(() => import("../pages/dashboard/Notifications"));
const Settings = lazy(() => import("../pages/dashboard/settings/Settings"));

const LeadershipCard = lazy(() => import("../pages/leadership/LeadershipCard"));

/* ==========================================
   MEMBER ELECTIONS
========================================== */

const Elections = lazy(() => import("../pages/elections/Elections"));
const ElectionApplication = lazy(() => import("../pages/elections/ElectionApplication"));
const MyApplications = lazy(() => import("../pages/elections/MyApplications"));
const Aspirants = lazy(() => import("../pages/elections/Aspirants"));
const Voting = lazy(() => import("../pages/elections/Voting"));
const MyVotes = lazy(() => import("../pages/elections/MyVotes"));

/* ==========================================
   LEADERSHIP WORKSPACE
========================================== */

const LeadershipLayout = lazy(() => import("../pages/leadership/LeadershipLayout"));
const LeadershipOverview = lazy(() => import("../pages/leadership/LeadershipOverview"));
const LeadershipProfile = lazy(() => import("../pages/leadership/LeadershipProfile"));

const LeadershipMembers = lazy(() => import("../pages/leadership/LeadershipMembers"));
const LeadershipMeetings = lazy(() => import("../pages/leadership/LeadershipMeetings"));
const LeadershipAnnouncements = lazy(() => import("../pages/leadership/LeadershipAnnouncements"));
const LeadershipReports = lazy(() => import("../pages/leadership/LeadershipReports"));
const LeadershipDocuments = lazy(() => import("../pages/leadership/LeadershipDocuments"));
const LeadershipCommittees = lazy(() => import("../pages/leadership/LeadershipCommittees"));
const LeadershipAnalytics = lazy(() => import("../pages/leadership/LeadershipAnalytics"));
const LeadershipSettings = lazy(() => import("../pages/leadership/LeadershipSettings"));
const LeadershipMeetingDetails = lazy(() => import("../pages/LeadershipMeetingDetails"));

/* ==========================================
   ADMIN LAYOUT & PAGES
========================================== */

const AdminLayout = lazy(() => import("../layouts/AdminLayout"));

const AdminDashboard = lazy(() => import("../pages/admin/AdminDashboard"));
const AdminSettings = lazy(() => import("../pages/admin/AdminSettings"));
const Members = lazy(() => import("../pages/admin/Members"));
const MemberDetails = lazy(() => import("../pages/admin/MemberDetails"));
const Payments = lazy(() => import("../pages/admin/Payments"));
const LeadershipPage = lazy(() => import("../pages/admin/leadership/LeadershipPage"));
const NewsAdmin = lazy(() => import("../pages/admin/news/NewsAdmin"));
const NewsEditor = lazy(() => import("../pages/admin/news/NewsEditor"));
const ContactInbox = lazy(() => import("../pages/admin/contact/ContactInbox"));

const AdminEvents = lazy(() => import("../pages/admin/events/Events"));
const CreateEvent = lazy(() => import("../pages/admin/events/CreateEvent"));
const EditEvent = lazy(() => import("../pages/admin/events/EditEvent"));
const ViewEvent = lazy(() => import("../pages/admin/events/ViewEvent"));

const JVPAtOneDashboard = lazy(() => import("../pages/admin/JVPAtOneDashboard"));
const JVPAtOneRegistrationsAdmin = lazy(() => import("../pages/admin/JVPAtOneRegistrationsAdmin"));
const JVPAtOneLeadersAdmin = lazy(() => import("../pages/admin/JVPAtOneLeadersAdmin"));
const JVPAtOnePhotosAdmin = lazy(() => import("../pages/admin/JVPAtOnePhotosAdmin"));

const AwardsAdmin = lazy(() => import("../pages/awards/admin/AwardsAdmin"));
const AwardManagement = lazy(() => import("../pages/awards/admin/AwardManagement"));
const AwardCategoryForm = lazy(() => import("../pages/awards/admin/AwardCategoryForm"));
const AwardContestantManagement = lazy(() => import("../pages/awards/admin/AwardContestantManagement"));
const AwardVotingManagement = lazy(() => import("../pages/awards/admin/AwardVotingManagement"));
const AwardResults = lazy(() => import("../pages/awards/admin/AwardResults"));


const SummitDashboard = lazy(() => import("../pages/admin/summit/SummitDashboard"));
const SummitRegistrations = lazy(() => import("../pages/admin/summit/SummitRegistrations"));
const SummitRegistrationDetails = lazy(() => import("../pages/admin/summit/SummitRegistrationDetails"));
const SummitCheckIn = lazy(() => import("../pages/admin/summit/SummitCheckIn"));
const AdminExhibitors = lazy(() => import("../pages/admin/summit/AdminExhibitors"));
const AdminSummitPosters = lazy(() => import("../pages/admin/AdminSummitPosters"));

const AdminElections = lazy(() => import("../pages/admin/elections/AdminElections"));
const CreateElection = lazy(() => import("../pages/admin/elections/CreateElection"));
const AdminElectionDetails = lazy(() => import("../pages/admin/elections/AdminElectionDetails"));
const EditElection = lazy(() => import("../pages/admin/elections/EditElection"));
const ElectionApplications = lazy(() => import("../pages/admin/elections/ElectionApplications"));
const ElectionAspirants = lazy(() => import("../pages/admin/elections/ElectionAspirants"));
const ElectionResults = lazy(() => import("../pages/admin/elections/ElectionResults"));

const AdminPrograms = lazy(() => import("../pages/admin/programs/Programs"));
const ProgramForm = lazy(() => import("../pages/admin/programs/ProgramForm"));
const ProgramImpactForm = lazy(() => import("../pages/admin/programs/ProgramImpactForm"));
const ActivityLogs = lazy(() => import("../pages/admin/ActivityLogs") );

/* ==========================================
   FINANCE WORKSPACE
========================================== */

const FinanceLayout = lazy(() => import("../pages/finance/FinanceLayout"));
const FinanceDashboard = lazy(() => import("../pages/finance/FinanceDashboard"));
const FinancePayments = lazy(() => import("../pages/finance/FinancePayments"));
const ManualMpesa = lazy(() => import("../pages/finance/ManualMpesa"));
const FinanceReports = lazy(() => import("../pages/finance/FinanceReports"));

const OfficeAssignments = lazy(() => import("../pages/admin/OfficeAssignments"));

/* ==========================================
   OTHER
========================================== */

const NotFound = lazy(() => import("../pages/NotFound"));

function AppRoutes() {
  return (
    <BrowserRouter>
      <Suspense fallback={<div className="route-loading">Loading page...</div>}>
      <Routes>

        {/* =====================================
            PUBLIC WEBSITE
        ====================================== */}

        <Route
          path="/"
          element={<Home />}
        />

        <Route
          path="/about"
          element={<About />}
        />

        <Route path="/programs" element={<Programs />} />
        <Route path="/program/:slug" element={<ProgramDetails />} />
        <Route path="/programs/:slug" element={<ProgramDetails />} />

        <Route
          path="/events"
          element={<Events />}
        />

        <Route
          path="/events/:slug"
          element={<Event />}
        />

        <Route
          path="/news"
          element={<News />}
        />

        <Route
          path="/news/:slug"
          element={<NewsArticle />}
        />  

        <Route
          path="/membership"
          element={<Membership />}
        />

        <Route path="/leadership" element={<Leadership />} />
        <Route path="/leadership/advisors" element={<AdvisorsDirectory />} />
        <Route path="/leadership/president" element={<PresidentPage />}/>  
        <Route path="/leadership/deputy-president" element={<DeputyPresidentPage />}/>
        <Route path="/leadership/prime-cabinet-secretary" element={<PrimeCabinetSecretaryPage />}/>
        <Route path="/leadership/attorney-general" element={<AttorneyGeneralPage />}/>
        <Route path="/leadership/secretary-to-cabinet" element={<SecretaryToCabinetPage />}/>

        <Route
          path="/leadership/executive"
          element={<ExecutiveTeam />}
        /> 

        <Route
  path="/leadership/assembly"
  element={<YouthAssembly />}
/>

        <Route
          path="/leadership/county/:countySlug"
          element={<CountyLeadership />}
        />  

        <Route
          path="/jvp-at-one"
          element={<JVPAtOne />}
        />  

        <Route
          path="/jvp-at-one/register"
          element={<JVPAtOneReister />}
        />

       <Route
  path="/jvp-at-one/leaders/register"
  element={<JVPAtOneLeadersRegister />}
/> 

        <Route
          path="/jvp-at-one/gallery"
          element={<JVPAtOneGallery />}
        />  

        {/* =====================================
    PUBLIC JVP AWARDS
====================================== */}

<Route
  path="/awards"
  element={<Awards />}
/>

<Route
  path="/awards/:awardId"
  element={<AwardVoting />}
/>

{/* Retain compatibility with old nomination links */}
<Route
  path="/awards/nominate"
  element={<Navigate to="/awards" replace />}
/>  

<Route
  path="/awards/:awardId/results"
  element={<PublicAwardResults />}
/>

        {/* =====================================
            PUBLIC ELECTIONS
        ====================================== */}

        <Route
          path="/elections"
          element={<PublicElection />}
        />

        <Route
          path="/elections/:electionId"
          element={<ElectionDetails />}
        />

        <Route
  path="/2027-programmes"
  element={<Programmes2027 />}
/>

        {/* =====================================
            SUMMIT
        ====================================== */}

        <Route
          path="/summit"
          element={<Summit />}
        />

        <Route
          path="/summit/register"
          element={<SummitRegistration />}
        />

        <Route
          path="/summit/ticket"
          element={<SummitTicketLookup />}
        />

        <Route
          path="/summit/verify-ticket"
          element={<SummitVerifyTicket />}
        />

        <Route
          path="/summit/planning-committee"
          element={<SummitPlanningCommittee />}
        />

        <Route
          path="/summit/guests"
          element={<SummitGuests />}
        />

        <Route
          path="/summit/poster"
          element={<SummitPosterForm />}
        />

        <Route
          path="/summit/poster/status"
          element={<SummitPosterStatus />}
        />

        <Route
          path="/summit/exhibitor-register"
          element={<ExhibitorRegistration />}
        />

        <Route
          path="/contact"
          element={<Contact />}
        />

        {/* =====================================
            AUTHENTICATION
        ====================================== */}

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        <Route
          path="/activate-membership"
          element={<ActivateMembership />}
        />

        <Route
          path="/verify-otp"
          element={<VerifyOTP />}
        />

        <Route
          path="/create-password"
          element={<CreatePassword />}
        />

        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />

        <Route
          path="/reset-password"
          element={<ResetPassword />}
        />

        {/* =====================================
            PAYMENT
        ====================================== */}

        <Route
          path="/payment"
          element={
            <ProtectedRoute>
              <Payment />
            </ProtectedRoute>
          }
        />

        <Route
  path="/membership/renew"
  element={
    <ProtectedRoute>
      <RenewMembership />
    </ProtectedRoute>
  }
/>

        <Route
          path="/payment/success"
          element={
            <ProtectedRoute>
              <PaymentSuccess />
            </ProtectedRoute>
          }
        />

        <Route
          path="/payment/failed"
          element={
            <ProtectedRoute>
              <PaymentFailed />
            </ProtectedRoute>
          }
        />

        {/* =====================================
            MEMBER DASHBOARD
        ====================================== */}

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >

          <Route
            index
            element={<Dashboard />}
          />

          <Route
            path="profile"
            element={<Profile />}
          />

          <Route
            path="membership-card"
            element={<MembershipCardPage />}
          />

          <Route
            path="events"
            element={<EventsDashboard />}
          />

          <Route
            path="events/:id"
            element={<EventDetails />}
          />

          <Route
            path="programs"
            element={<ProgramsDashboard />}
          />

          <Route
            path="certificates"
            element={<Certificates />}
          />

          <Route
            path="notifications"
            element={<Notifications />}
          />

          <Route
            path="settings"
            element={<Settings />}
          />

          {/* =====================================
              MEMBER ELECTIONS
          ====================================== */}

          <Route
            path="elections"
            element={<Elections />}
          />

          <Route
            path="elections/my-applications"
            element={<MyApplications />}
          />

          <Route
            path="elections/my-votes"
            element={<MyVotes />}
          />

          <Route
            path="elections/:electionId"
            element={<ElectionDetails />}
          />

          <Route
            path="elections/:electionId/aspirants"
            element={<Aspirants />}
          />

          <Route
            path="elections/:electionId/positions/:positionId/apply"
            element={<ElectionApplication />}
          />

          <Route
            path="elections/:electionId/positions/:positionId/vote"
            element={<Voting />}
          />

        </Route>

        {/* =====================================
            LEADERSHIP WORKSPACE
        ====================================== */}

        <Route
          path="/workspace/leadership"
          element={
            <ProtectedRoute>
              <LeadershipLayout />
            </ProtectedRoute>
          }
        >

          <Route
            index
            element={<LeadershipOverview />}
          />

          <Route
            path="profile"
            element={<LeadershipProfile />}
          />

          <Route
            path="card"
            element={<LeadershipCard />}
          />

          <Route
            path="members"
            element={<LeadershipMembers />}
          />

          <Route
            path="meetings"
            element={<LeadershipMeetings />}
          />

          <Route
            path="meetings/:meetingId"
            element={<LeadershipMeetingDetails />}
          />

          <Route
            path="announcements"
            element={<LeadershipAnnouncements />}
          />

          <Route
            path="reports"
            element={<LeadershipReports />}
          />

          <Route
            path="documents"
            element={<LeadershipDocuments />}
          />

          <Route
            path="committees"
            element={<LeadershipCommittees />}
          />

          <Route
            path="analytics"
            element={<LeadershipAnalytics />}
          />

          <Route
            path="settings"
            element={<LeadershipSettings />}
          />

        </Route>

        {/* =====================================
            ADMIN DASHBOARD
        ====================================== */}

        <Route
          path="/admin"
          element={
            <PermissionRoute
              permission={PERMISSIONS.VIEW_MEMBERS}
            >
              <AdminLayout />
            </PermissionRoute>
          }
        >

          {/* Admin Home */}

          <Route
            index
            element={
              <PermissionRoute
                permission={PERMISSIONS.VIEW_REPORTS}
              >
                <AdminDashboard />
              </PermissionRoute>
            }
          />

          {/* =====================================
    ADMIN PROFILE
====================================== */}

<Route
  path="profile"
  element={<Profile />}
/>

{/* =====================================
    ADMIN SETTINGS
====================================== */}

<Route
  path="settings"
  element={
    <PermissionRoute
      permission={PERMISSIONS.MANAGE_SETTINGS}
    >
      <AdminSettings />
    </PermissionRoute>
  }
/>

<Route
  path="activity-logs"
  element={
    <PermissionRoute
      permission={PERMISSIONS.VIEW_REPORTS}
    >
      <ActivityLogs />
    </PermissionRoute>
  }
/>

          {/* =====================================
              MEMBERS
          ====================================== */}

          <Route
            path="members"
            element={
              <PermissionRoute
                permission={PERMISSIONS.VIEW_MEMBERS}
              >
                <Members />
              </PermissionRoute>
            }
          />

          <Route
            path="members/:id"
            element={
              <PermissionRoute
                permission={PERMISSIONS.VIEW_MEMBERS}
              >
                <MemberDetails />
              </PermissionRoute>
            }
          />

          {/* =====================================
              LEADERSHIP
          ====================================== */}

          <Route
            path="leadership"
            element={
              <PermissionRoute
                permission={PERMISSIONS.VIEW_MEMBERS}
              >
                <LeadershipPage />
              </PermissionRoute>
            }
          />

          <Route
            path="news"
            element={
              <PermissionRoute
                permission={PERMISSIONS.VIEW_NEWS}
              >
                <NewsAdmin />
              </PermissionRoute>
            }
          />

          <Route
            path="news/create"
            element={
              <PermissionRoute
                permission={PERMISSIONS.CREATE_NEWS}
              >
                <NewsEditor />
              </PermissionRoute>
            }
          />

          <Route
            path="news/:id/edit"
            element={
              <PermissionRoute
                permission={PERMISSIONS.EDIT_NEWS}
              >
                <NewsEditor />
              </PermissionRoute>
            }
          />  

          <Route
  path="/admin/contact"
  element={<ContactInbox />}
/>

          {/* =====================================
              PAYMENTS
          ====================================== */}

          <Route
            path="payments"
            element={
              <PermissionRoute
                permission={PERMISSIONS.VIEW_PAYMENTS}
              >
                <Payments />
              </PermissionRoute>
            }
          />

          {/* =====================================
              EVENTS
          ====================================== */}

          <Route
            path="events"
            element={
              <PermissionRoute
                permission={PERMISSIONS.VIEW_EVENTS}
              >
                <AdminEvents />
              </PermissionRoute>
            }
          />

          <Route
            path="events/create"
            element={
              <PermissionRoute
                permission={PERMISSIONS.CREATE_EVENT}
              >
                <CreateEvent />
              </PermissionRoute>
            }
          />

          <Route
            path="events/:id"
            element={
              <PermissionRoute
                permission={PERMISSIONS.VIEW_EVENTS}
              >
                <ViewEvent />
              </PermissionRoute>
            }
          />

          <Route
            path="events/:id/edit"
            element={
              <PermissionRoute
                permission={PERMISSIONS.EDIT_EVENT}
              >
                <EditEvent />
              </PermissionRoute>
            }
          />

          {/* =====================================
    JVP @ 1 MANAGEMENT
====================================== */}

<Route
  path="jvp-at-one"
  element={
    <PermissionRoute permission={PERMISSIONS.VIEW_EVENTS}>
      <JVPAtOneDashboard />
    </PermissionRoute>
  }
/>

<Route
  path="jvp-at-one/registrations"
  element={
    <PermissionRoute permission={PERMISSIONS.VIEW_EVENTS}>
      <JVPAtOneRegistrationsAdmin />
    </PermissionRoute>
  }
/>

<Route
  path="jvp-at-one/leaders"
  element={
    <PermissionRoute permission={PERMISSIONS.VIEW_EVENTS}>
      <JVPAtOneLeadersAdmin />
    </PermissionRoute>
  }
/>

<Route
  path="jvp-at-one/photos"
  element={
    <PermissionRoute permission={PERMISSIONS.VIEW_EVENTS}>
      <JVPAtOnePhotosAdmin />
    </PermissionRoute>
  }
/> 



          {/* =====================================
              SUMMIT
          ====================================== */}

          <Route
            path="summit"
            element={
              <PermissionRoute
                permission={PERMISSIONS.VIEW_EVENTS}
              >
                <SummitDashboard />
              </PermissionRoute>
            }
          />

          <Route
            path="summit/registrations"
            element={
              <PermissionRoute
                permission={PERMISSIONS.VIEW_EVENTS}
              >
                <SummitRegistrations />
              </PermissionRoute>
            }
          />

          <Route
            path="summit/registrations/:registrationId"
            element={
              <PermissionRoute
                permission={PERMISSIONS.VIEW_EVENTS}
              >
                <SummitRegistrationDetails />
              </PermissionRoute>
            }
          />

          <Route
            path="summit/check-in"
            element={
              <PermissionRoute
                permission={PERMISSIONS.VIEW_EVENTS}
              >
                <SummitCheckIn />
              </PermissionRoute>
            }
          />

          <Route
            path="summit/exhibitors"
            element={<AdminExhibitors />}
          />

          <Route
            path="summit/posters"
            element={<AdminSummitPosters />}
          />

          <Route
  path="awards"
  element={
    <PermissionRoute
      permission={PERMISSIONS.VIEW_EVENTS}
    >
      <AwardsAdmin />
    </PermissionRoute>
  }
/>

<Route
  path="awards/:awardId"
  element={
    <PermissionRoute permission={PERMISSIONS.VIEW_EVENTS}>
      <AwardManagement />
    </PermissionRoute>
  }
/>

<Route
  path="awards/:awardId/categories/new"
  element={
    <PermissionRoute permission={PERMISSIONS.VIEW_EVENTS}>
      <AwardCategoryForm />
    </PermissionRoute>
  }
/>

<Route
  path="awards/:awardId/categories/:categoryId"
  element={
    <PermissionRoute permission={PERMISSIONS.VIEW_EVENTS}>
      <AwardCategoryForm />
    </PermissionRoute>
  }
/>

<Route
  path="awards/:awardId/categories/:categoryId/contestants"
  element={
    <PermissionRoute permission={PERMISSIONS.VIEW_EVENTS}>
      <AwardContestantManagement />
    </PermissionRoute>
  }
/>

<Route
  path="awards/:awardId/voting"
  element={
    <PermissionRoute permission={PERMISSIONS.VIEW_EVENTS}>
      <AwardVotingManagement />
    </PermissionRoute>
  }
/>

<Route
  path="awards/:awardId/results"
  element={
    <PermissionRoute permission={PERMISSIONS.VIEW_EVENTS}>
      <AwardResults />
    </PermissionRoute>
  }
/>

          {/* =====================================
              ADMIN ELECTIONS
          ====================================== */}

          <Route
            path="elections"
            element={
              <PermissionRoute
                permission={PERMISSIONS.MANAGE_ELECTIONS}
              >
                <AdminElections />
              </PermissionRoute>
            }
          />

          <Route
            path="elections/create"
            element={
              <PermissionRoute
                permission={PERMISSIONS.MANAGE_ELECTIONS}
              >
                <CreateElection />
              </PermissionRoute>
            }
          />

          <Route
            path="elections/applications"
            element={
              <PermissionRoute
                permission={PERMISSIONS.MANAGE_ELECTIONS}
              >
                <ElectionApplications />
              </PermissionRoute>
            }
          />

          <Route
            path="elections/aspirants"
            element={
              <PermissionRoute
                permission={PERMISSIONS.MANAGE_ELECTIONS}
              >
                <ElectionAspirants />
              </PermissionRoute>
            }
          />

          <Route
            path="elections/:electionId"
            element={
              <PermissionRoute
                permission={PERMISSIONS.MANAGE_ELECTIONS}
              >
                <AdminElectionDetails />
              </PermissionRoute>
            }
          />

          <Route
            path="elections/:electionId/edit"
            element={
              <PermissionRoute
                permission={PERMISSIONS.MANAGE_ELECTIONS}
              >
                <EditElection />
              </PermissionRoute>
            }
          />

          <Route
            path="elections/:electionId/results"
            element={
              <PermissionRoute
                permission={PERMISSIONS.MANAGE_ELECTIONS}
              >
                <ElectionResults />
              </PermissionRoute>
            }
          />


       <Route
  path="programs"
  element={
    <PermissionRoute
      permission={PERMISSIONS.VIEW_EVENTS}
    >
      <AdminPrograms />
    </PermissionRoute>
  }
/>

        <Route
  path="programs/create"
  element={
    <PermissionRoute
      permission={PERMISSIONS.CREATE_EVENT}
    >
      <ProgramForm />
    </PermissionRoute>
  }
/>  

<Route
  path="programs/edit/:id"
  element={
    <PermissionRoute permission={PERMISSIONS.VIEW_EVENTS}>
      <ProgramForm mode="edit" />
    </PermissionRoute>
  }
/>


<Route
  path="programs/:id/impact"
  element={
    <PermissionRoute permission={PERMISSIONS.VIEW_EVENTS}>
      <ProgramImpactForm />
    </PermissionRoute>
  }
/>

<Route
  path="/admin/office-assignments"
  element={<OfficeAssignments />}
/>

        </Route>

        {/* =====================================
            FINANCE WORKSPACE
        ====================================== */}

        <Route
          path="/finance"
          element={
            <ProtectedRoute>
              <PermissionRoute
                permission={PERMISSIONS.VIEW_FINANCE_DASHBOARD}
              >
                <FinanceLayout />
              </PermissionRoute>
            </ProtectedRoute>
          }
        >

          {/* =====================================
              FINANCE DASHBOARD
          ====================================== */}

          <Route
            index
            element={<FinanceDashboard />}
          />

          {/* =====================================
              PAYMENT RECORDS
          ====================================== */}

          <Route
            path="payments"
            element={
              <PermissionRoute
                permission={PERMISSIONS.VIEW_PAYMENTS}
              >
                <FinancePayments />
              </PermissionRoute>
            }
          />

          {/* =====================================
              MANUAL M-PESA VERIFICATION
          ====================================== */}

          <Route
            path="payments/manual-mpesa"
            element={
              <PermissionRoute
                permission={PERMISSIONS.VIEW_PAYMENTS}
              >
                <ManualMpesa />
              </PermissionRoute>
            }
          />

          {/* =====================================
              FINANCIAL REPORTS
          ====================================== */}

          <Route
            path="reports"
            element={
              <PermissionRoute
                permission={PERMISSIONS.VIEW_REPORTS}
              >
                <FinanceReports />
              </PermissionRoute>
            }
          />

        </Route>

        {/* =====================================
            404
        ====================================== */}

        <Route
          path="*"
          element={<NotFound />}
        />

            </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default AppRoutes;


