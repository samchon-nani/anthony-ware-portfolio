import { DesktopPage } from "./DesktopPage";

/** A real 404 (the status comes from Next), but the recruiter still lands on the desktop with About Me open. */
export default function NotFound() {
  return <DesktopPage />;
}
