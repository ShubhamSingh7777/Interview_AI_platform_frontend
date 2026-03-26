// src/app/(user)/jobs/[id]/page.tsx

import JobDetailPage from "@/Layout/user/jobs/JobDetail";

export default function Page() {
  return <JobDetailPage />  // ← useParams() se id khud leta hai
}