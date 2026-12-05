import { Link } from "react-router-dom";
import Card from "../components/shared/Card";

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-md flex-col justify-center px-4 py-12">
      <Card className="border border-charcoal/10 p-8 text-center">
        <h1 className="font-serif font-bold tracking-tight text-3xl text-charcoal">
          404 - Page not found
        </h1>
        <p className="mt-3 text-sm text-charcoal/60">
          The page you are looking for doesn&apos;t exist or has been moved.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center justify-center rounded-lg bg-lavender px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-lavender/90"
        >
          Back to home
        </Link>
      </Card>
    </div>
  );
}
