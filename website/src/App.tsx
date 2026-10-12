import { Navigate, Route, Routes } from 'react-router-dom';

import { ScrollManager } from './components/ScrollManager';
import { AdminLayout } from './layouts/AdminLayout';
import { AppLayout } from './layouts/AppLayout';
import { AdminDashboard, EditSlots, Pipeline, Questions } from './pages/Admin';
import { AdminApplications, AdminApprovals, AdminSchedule } from './pages/AdminProgram';
import { AdminMentors } from './pages/AdminMentors';
import { Account } from './pages/Account';
import { ApplyForm } from './pages/Apply';
import { Login, Onboarding, SignUp } from './pages/Auth';
import { Advisor } from './pages/Advisor';
import { Assessment } from './pages/Assessment';
import { CareerPath } from './pages/CareerPath';
import { Explore, OpportunityApplied, OpportunityDetail } from './pages/Explore';
import { HealthRequirements } from './pages/Health';
import { Home } from './pages/Home';
import { Landing } from './pages/Landing';
import { Learn, Module } from './pages/Learn';
import { Agreements } from './pages/Agreements';
import { ConsentFormDoc, HipaaFormDoc } from './pages/Forms';
import { Privacy, Terms } from './pages/Legal';
import { MentorLayout } from './layouts/MentorLayout';
import { MentorMyProfile, MentorQuestions } from './pages/Mentor';
import { AskQuestion, MentorProfile, Mentors } from './pages/Mentors';
import { MentorNotifications, StudentNotifications } from './pages/Notifications';
import { ForgotPassword, ResetPassword, VerifyEmail } from './pages/EmailFlows';
import { PublicNotFound, ShellNotFound } from './pages/NotFound';
import { AccountSettings, EditProfile, Portfolio, Profile } from './pages/Profile';
import {
  Applications,
  Reflection,
  RequestLetter,
  Schedule,
  ShiftCheckIn,
  ShiftComplete,
} from './pages/Schedule';
import { Testimonials } from './pages/Testimonials';
import { Ambassadors } from './pages/Ambassadors';
import { Support } from './pages/Support';
import { Faq } from './pages/Faq';
import { ParentFaq } from './pages/ParentFaq';
import { About } from './pages/About';

export default function App() {
  return (
    <>
      <ScrollManager />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/account" element={<Account />} />
        <Route path="/careers/:id" element={<CareerPath />} />
        <Route path="/testimonials" element={<Testimonials />} />
        <Route path="/ambassadors" element={<Ambassadors />} />
        <Route path="/support" element={<Support />} />
        <Route path="/faq" element={<Faq />} />
        <Route path="/parent-faq" element={<ParentFaq />} />
        <Route path="/about" element={<About />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/forms/consent" element={<ConsentFormDoc />} />
        <Route path="/forms/hipaa" element={<HipaaFormDoc />} />

        <Route path="/app" element={<AppLayout />}>
          <Route index element={<Home />} />
          <Route path="learn" element={<Learn />} />
          <Route path="module/:id" element={<Module />} />
          <Route path="assessment" element={<Assessment />} />
          <Route path="explore" element={<Explore />} />
          <Route path="opportunity/:id" element={<OpportunityDetail />} />
          <Route path="apply/:id" element={<ApplyForm />} />
          <Route path="applied" element={<OpportunityApplied />} />
          <Route path="health" element={<HealthRequirements />} />
          <Route path="agreements" element={<Agreements />} />
          <Route path="advisor" element={<Advisor />} />
          <Route path="mentors" element={<Mentors />} />
          <Route path="mentors/:id" element={<MentorProfile />} />
          <Route path="ask/:id" element={<AskQuestion />} />
          <Route path="schedule" element={<Schedule />} />
          <Route path="check-in" element={<ShiftCheckIn />} />
          <Route path="reflection" element={<Reflection />} />
          <Route path="shift-complete" element={<ShiftComplete />} />
          <Route path="request-letter" element={<RequestLetter />} />
          <Route path="applications" element={<Applications />} />
          <Route path="notifications" element={<StudentNotifications />} />
          <Route path="profile" element={<Profile />} />
          <Route path="profile/edit" element={<EditProfile />} />
          <Route path="profile/account" element={<AccountSettings />} />
          <Route path="portfolio" element={<Portfolio />} />
          <Route path="*" element={<ShellNotFound to="/app" label="Back to Home" />} />
        </Route>

        {/* Trimmed to the three mentor-facing pages (owner's call): profile,
            questions, notifications. Shifts/applicants/schedule/students/
            requests come back when the mentor portal proper ships. */}
        <Route path="/mentor" element={<MentorLayout />}>
          <Route index element={<Navigate to="/mentor/questions" replace />} />
          <Route path="questions" element={<MentorQuestions />} />
          <Route path="notifications" element={<MentorNotifications />} />
          <Route path="profile" element={<MentorMyProfile />} />
          <Route path="*" element={<ShellNotFound to="/mentor/questions" label="Back to Questions" />} />
        </Route>

        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="applications" element={<AdminApplications />} />
          <Route path="schedule" element={<AdminSchedule />} />
          <Route path="approvals" element={<AdminApprovals />} />
          <Route path="mentors" element={<AdminMentors />} />
          <Route path="slots" element={<EditSlots />} />
          <Route path="post-slot" element={<Navigate to="/admin/slots" replace />} />
          <Route path="questions" element={<Questions />} />
          <Route path="pipeline" element={<Pipeline />} />
          <Route path="*" element={<ShellNotFound to="/admin" label="Back to Dashboard" />} />
        </Route>

        <Route path="*" element={<PublicNotFound />} />
      </Routes>
    </>
  );
}
