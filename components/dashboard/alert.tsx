import { estimateFee } from "@/lib/utils";
import { ExternalLink, Info, TriangleAlert } from "lucide-react";
import Link from "next/link";

export default function WarningAlert({
  heading,
  content,
  link,
}: {
  heading: string;
  content: string;
  link?: string;
}) {
  return (
    <div
      className="bg-yellow-50 border border-yellow-200 text-sm text-yellow-800 rounded-lg p-4 dark:bg-yellow-800/10 dark:border-yellow-900 dark:text-yellow-500 mb-3"
      role="alert"
      aria-labelledby="hs-with-description-label"
    >
      <div className="flex items-center justify-between">
        <div className="flex">
          <TriangleAlert className="shrink-0 size-4 mt-0.5" />
          <div className="ms-4">
            <h3
              id="hs-with-description-label"
              className="text-sm font-semibold mb-1"
            >
              {heading}
            </h3>
            <div className="text-sm text-yellow-700">{content}</div>
          </div>
        </div>

        {/* <Link href="/mechanic/my-account"> */}
        {link && (
          <Link href={link}>
            <ExternalLink className="shrink-0 size-5 mt-0.5 cursor-pointer" />
          </Link>
        )}
      </div>
    </div>
  );
}

export function InfoAlert({
  heading,
  content,
  link,
}: {
  heading: string;
  content: string;
  link?: string;
}) {
  return (
    <div
      className="bg-blue-100 border border-blue-200 text-sm text-blue-800 rounded-lg p-4 dark:bg-blue-800/10 dark:border-blue-900 dark:text-blue-500 mb-3"
      role="alert"
      aria-labelledby="hs-with-description-label"
    >
      <div className="flex items-center justify-between">
        <div className="flex">
          <Info className="shrink-0 size-4 mt-0.5" />
          <div className="ms-4">
            {heading && (
              <h3
                id="hs-with-description-label"
                className="text-sm font-semibold mb-1"
              >
                {heading}
              </h3>
            )}

            <div className="text-sm text-blue-800">{content}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
