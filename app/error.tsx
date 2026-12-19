"use client";

import ErrorState from "@/components/ErrorState/ErrorState";

type Props = {
  error: Error & { digest?: string };
  unstable_retry: () => void;
};

export default function RootError({ error, unstable_retry }: Props) {
  return <ErrorState error={error} onRetry={unstable_retry} />;
}
