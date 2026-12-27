import { requestLanguage } from "../../lib/request-language";
import NotFoundCard from "../ui/not-found-card";

/** Inside the shell of the members, which already has the logo and the language of the account. */
export default async function MemberNotFound() {
  return <div className="mx-auto max-w-md"><NotFoundCard language={await requestLanguage()} home="/dashboard" /></div>;
}
