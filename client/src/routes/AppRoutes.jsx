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

import Home from "../pages/Home";
import About from "../pages/about/About";
import Programs from "../pages/programs/Programs";
import Events from "../pages/events/Events";
import Event from "../pages/events/Event";
import News from "../pages/news/News";
import NewsArticle from "../pages/news/NewsArticle";
import Membership from "../pages/membership/Membership";
import Summit from "../pages/summit/SummitPage";
import SummitRegistration from "../pages/summit/SummitRegistration";
import SummitTicketLookup from "../pages/summit/SummitTicketLookup";
import SummitVerifyTicket from "../pages/summit/SummitVerifyTicket";
import SummitPlanningCommittee from "../pages/summit/SummitPlanningCommittee";
import ExhibitorRegistration from "../pages/summit/ExhibitorRegistration";
import SummitGuests from "../pages/summit/SummitGuests";
import SummitPosterForm from "../pages/summit-poster/SummitPosterForm";
import SummitPosterStatus from "../pages/summit-poster/SummitPosterStatus";
import Contact from "../pages/contact/Contact";
import Leadership from "../pages/leadership/Leadership";
import AdvisorsDirectory from "../pages/leadership/AdvisorsDirectory";
import PresidentPage from "../pages/leadership/PresidentPage";
import DeputyPresidentPage from "../pages/leadership/DeputyPresidentPage";
import PrimeCabinetSecretaryPage from "../pages/leadership/PrimeCabinetSecretaryPage";
import AttorneyGeneralPage from "../pages/leadership/AttorneyGeneralPage";
import SecretaryToCabinetPage from "../pages/leadership/SecretaryToCabinetPage";
import ExecutiveTeam from "../pages/leadership/ExecutiveTeam";
import YouthAssembly from "../pages/leadership/YouthAssembly";
import CountyLeadership from "../pages/leadership/CountyLeadership";
import ProgramDetails from "../pages/programs/ProgramDetails";
import Programmes2027 from "../pages/programs/Programmes2027";
import JVPAtOne from "../pages/JVPAtOne";
import JVPAtOneReister from "../pages/JVPAtOneRegister";
import JVPAtOneLeadersRegister from "../pages/JVPAtOneLeadersRegister";
import JVPAtOneGallery from "../pages/JVPAtOneGallery";
import Awards from "../pages/awards/Awards";
import AwardVoting from "../pages/awards/AwardVoting";
import PublicAwardResults from "../pages/awards/PublicAwardResults";
import PublicElection from "../pages/elections/PublicElection";
import ElectionDetails from "../pages/elections/ElectionDetails";
import VerifyMembership from "../pages/membership/VerifyMembership";
import VerifyLeadershipCard from "../pages/leadership/VerifyLeadershipCard";




/* ==========================================
   AUTHENTICATION
========================================== */

import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import ActivateMembership from "../pages/auth/ActivateMembership";
import VerifyOTP from "../pages/auth/VerifyOTP";
import CreatePassword from "../pages/auth/CreatePassword";
import ForgotPassword from "../pages/auth/ForgotPassword";
import ResetPassword from "../pages/auth/ResetPassword";


/* ==========================================
   PAYMENT
========================================== */

import Payment from "../pages/payment/Payment";
import PaymentSuccess from "../pages/payment/PaymentSuccess";
import PaymentFailed from "../pages/payment/PaymentFailed";
import RenewMembership from "../pages/membership/RenewMembership";
/* ==========================================
   MEMBER LAYOUT & PAGES
========================================== */

import DashboardLayout from "../layouts/DashboardLayout";

import Dashboard from "../pages/dashboard/Dashboard";
import Profile from "../pages/profile/Profile";
import MembershipCardPage from "../features/member-card/MembershipCardPage";
import EventsDashboard from "../pages/dashboard/Events";
import EventDetails from "../pages/dashboard/EventDetails";
import ProgramsDashboard from "../pages/dashboard/Programs";
import Certificates from "../pages/dashboard/Certificates";
import Notifications from "../pages/dashboard/Notifications";
import Settings from "../pages/dashboard/settings/Settings";
import LeadershipCard from "../pages/leadership/LeadershipCard";
import Elections from "../pages/elections/Elections";
import ElectionApplication from "../pages/elections/ElectionApplication";
import MyApplications from "../pages/elections/MyApplications";
import Aspirants from "../pages/elections/Aspirants";
import Voting from "../pages/elections/Voting";
import MyVotes from "../pages/elections/MyVotes";
import Meeting from "../pages/dashboard/Meeting";


/* ==========================================
   LEADERSHIP WORKSPACE
========================================== */

import LeadershipLayout from "../pages/leadership/LeadershipLayout";
import LeadershipOverview from "../pages/leadership/LeadershipOverview";
import LeadershipProfile from "../pages/leadership/LeadershipProfile";
import LeadershipMembers from "../pages/leadership/LeadershipMembers";
import LeadershipMeetings from "../pages/leadership/LeadershipMeetings";
import LeadershipAnnouncements from "../pages/leadership/LeadershipAnnouncements";
import LeadershipReports from "../pages/leadership/LeadershipReports";
import LeadershipDocuments from "../pages/leadership/LeadershipDocuments";
import LeadershipCommittees from "../pages/leadership/LeadershipCommittees";
import LeadershipAnalytics from "../pages/leadership/LeadershipAnalytics";
import LeadershipSettings from "../pages/leadership/LeadershipSettings";
import LeadershipMeetingDetails from "../pages/LeadershipMeetingDetails";
import LeadershipCertificate from "../pages/leadership/LeadershipCertificate";

/* ==========================================
   ADMIN LAYOUT & PAGES
========================================== */

import AdminLayout from "../layouts/AdminLayout";

import AdminDashboard from "../pages/admin/AdminDashboard";
import AdminSettings from "../pages/admin/AdminSettings";
import Members from "../pages/admin/Members";
import MemberDetails from "../pages/admin/MemberDetails";
import Payments from "../pages/admin/Payments";
import LeadershipPage from "../pages/admin/leadership/LeadershipPage";
import NewsAdmin from "../pages/admin/news/NewsAdmin";
import NewsEditor from "../pages/admin/news/NewsEditor";
import AnnouncementsAdmin from "../pages/admin/Announcements/AnnouncementsAdmin";
import ContactInbox from "../pages/admin/contact/ContactInbox";
import AdminEvents from "../pages/admin/events/Events";
import CreateEvent from "../pages/admin/events/CreateEvent";
import EditEvent from "../pages/admin/events/EditEvent";
import ViewEvent from "../pages/admin/events/ViewEvent";
import JVPAtOneDashboard from "../pages/admin/JVPAtOneDashboard";
import JVPAtOneRegistrationsAdmin from "../pages/admin/JVPAtOneRegistrationsAdmin";
import JVPAtOneLeadersAdmin from "../pages/admin/JVPAtOneLeadersAdmin";
import JVPAtOnePhotosAdmin from "../pages/admin/JVPAtOnePhotosAdmin";
import AwardsAdmin from "../pages/awards/admin/AwardsAdmin";
import AwardManagement from "../pages/awards/admin/AwardManagement";
import AwardCategoryForm from "../pages/awards/admin/AwardCategoryForm";
import AwardContestantManagement from "../pages/awards/admin/AwardContestantManagement";
import AwardVotingManagement from "../pages/awards/admin/AwardVotingManagement";
import AwardResults from "../pages/awards/admin/AwardResults";
import SummitDashboard from "../pages/admin/summit/SummitDashboard";
import SummitRegistrations from "../pages/admin/summit/SummitRegistrations";
import SummitRegistrationDetails from "../pages/admin/summit/SummitRegistrationDetails";
import SummitCheckIn from "../pages/admin/summit/SummitCheckIn";
import AdminExhibitors from "../pages/admin/summit/AdminExhibitors";
import AdminSummitPosters from "../pages/admin/AdminSummitPosters";
import AdminElections from "../pages/admin/elections/AdminElections";
import CreateElection from "../pages/admin/elections/CreateElection";
import AdminElectionDetails from "../pages/admin/elections/AdminElectionDetails";
import EditElection from "../pages/admin/elections/EditElection";
import ElectionApplications from "../pages/admin/elections/ElectionApplications";
import ElectionAspirants from "../pages/admin/elections/ElectionAspirants";
import ElectionResults from "../pages/admin/elections/ElectionResults";
import AdminPrograms from "../pages/admin/programs/Programs";
import ProgramForm from "../pages/admin/programs/ProgramForm";
import ProgramImpactForm from "../pages/admin/programs/ProgramImpactForm";
import ActivityLogs from "../pages/admin/ActivityLogs";


/* ==========================================
   FINANCE WORKSPACE
========================================== */

import FinanceLayout from "../pages/finance/FinanceLayout";
import FinanceDashboard from "../pages/finance/FinanceDashboard";
import FinancePayments from "../pages/finance/FinancePayments";
import ManualMpesa from "../pages/finance/ManualMpesa";
import FinanceReports from "../pages/finance/FinanceReports";
import OfficeAssignments from "../pages/admin/OfficeAssignments";
/* ==========================================
   OTHER
========================================== */

import NotFound from "../pages/NotFound";
function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>

        {/* =====================================
            PUBLIC WEBSITE
        ====================================== */}

        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />

        <Route path="/programs" element={<Programs />} />
        <Route path="/program/:slug" element={<ProgramDetails />} />
        <Route path="/programs/:slug" element={<ProgramDetails />} />

        <Route path="/events" element={<Events />} />
        <Route path="/events/:slug" element={<Event />} />

        <Route path="/news" element={<News />} />
        <Route  path="/news/:slug" element={<NewsArticle />} />  

        <Route path="/membership" element={<Membership />}  />
        <Route path="/verify/:memberNumber" element={<VerifyMembership />} />
        <Route path="/leadership" element={<Leadership />} />
        <Route path="/leadership/advisors" element={<AdvisorsDirectory />} />
        <Route path="/leadership/president" element={<PresidentPage />}/>  
        <Route path="/leadership/deputy-president" element={<DeputyPresidentPage />}/>
        <Route path="/leadership/prime-cabinet-secretary" element={<PrimeCabinetSecretaryPage />}/>
        <Route path="/leadership/attorney-general" element={<AttorneyGeneralPage />}/>
        <Route path="/leadership/secretary-to-cabinet" element={<SecretaryToCabinetPage />}/>
        <Route  path="/leadership/executive" element={<ExecutiveTeam />}/> 
        <Route path="/leadership/assembly" element={<YouthAssembly />}/>
        <Route path="/leadership/county/:countySlug" element={<CountyLeadership />} />  
        <Route path="/jvp-at-one" element={<JVPAtOne />} />  
        <Route  path="/jvp-at-one/register" element={<JVPAtOneReister />} />
        <Route path="/jvp-at-one/leaders/register" element={<JVPAtOneLeadersRegister />}/> 
        <Route path="/jvp-at-one/gallery" element={<JVPAtOneGallery />} />  
        <Route path="/awards" element={<Awards />} />
        <Route path="/awards/:awardId" element={<AwardVoting />} />
        <Route path="/awards/nominate" element={<Navigate to="/awards" replace />} />  
        <Route path="/awards/:awardId/results" element={<PublicAwardResults />} />
        <Route path="/elections"  element={<PublicElection />} />
        <Route  path="/elections/:electionId"  element={<ElectionDetails />} />
        <Route path="/2027-programmes" element={<Programmes2027 />} />
        <Route path="/summit" element={<Summit />} />
        <Route path="/summit/register" element={<SummitRegistration />}/>
        <Route path="/summit/ticket" element={<SummitTicketLookup />} />
        <Route path="/summit/verify-ticket" element={<SummitVerifyTicket />}/>
        <Route path="/summit/planning-committee" element={<SummitPlanningCommittee />} />
        <Route path="/summit/guests" element={<SummitGuests />} />
        <Route path="/summit/poster" element={<SummitPosterForm />} />
        <Route path="/summit/poster/status" element={<SummitPosterStatus />} />
        <Route path="/summit/exhibitor-register"  element={<ExhibitorRegistration />}  />
        <Route path="/contact" element={<Contact />} />

        <Route  path="/leadership-card/verify/:code" element={<VerifyLeadershipCard />} />

        
        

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

          <Route path="meetings" element={<Meeting />} />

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
  path="certificate"
  element={<LeadershipCertificate />}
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
  path="announcements"
  element={
    <PermissionRoute
      permission={PERMISSIONS.MANAGE_ANNOUNCEMENTS}
    >
      <AnnouncementsAdmin />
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

        <Route  path="*"  element={<NotFound />} />

            </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;