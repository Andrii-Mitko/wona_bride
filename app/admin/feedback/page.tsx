import { connectDB } from "@/lib/mongodb";
import Feedback from "@/models/Feedback";
import { isAdminAuthenticated } from "@/lib/auth";
import { redirect } from "next/navigation";
import FeedbackAdminList from "@/components/FeedbackAdminList/FeedbackAdminList";
import Pagination from "@/components/Pagination/Pagination";
import css from "./page.module.css";

type Props = {
  searchParams: Promise<{
    page?: string;
  }>;
};

export const dynamic = "force-dynamic";

export default async function AdminFeedbackPage({ searchParams }: Props) {
  await connectDB();

  if (!(await isAdminAuthenticated())) {
    redirect("/admin/login");
  }

  const params = await searchParams;

  const currentPage = Number(params.page) || 1;

  const limit = 20;

  const skip = (currentPage - 1) * limit;

  const totalFeedbacks = await Feedback.countDocuments();

  const feedbacks = await Feedback.find()
    .sort({
      createdAt: -1,
    })
    .skip(skip)
    .limit(limit)
    .lean();

  const totalPages = Math.ceil(totalFeedbacks / limit);

  return (
    <main className={css.page}>
      <h1 className={css.title}>Відгуки клієнтів</h1>

      <FeedbackAdminList feedbacks={JSON.parse(JSON.stringify(feedbacks))} />
      <Pagination
        totalPages={totalPages}
        currentPage={currentPage}
        pathname="/admin/feedback"
      />
    </main>
  );
}
