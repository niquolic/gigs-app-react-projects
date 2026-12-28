import { requestLanguage } from "../../lib/request-language";
import NotFoundCard from "../ui/not-found-card";

/** Inside the shell of the members, which already has the logo and the language of the account. */
export default async function MemberNotFound() {
  return <div className="bg-band px-4.5 pb-20 pt-8"><div className="mx-auto max-w-xl"><NotFoundCard language={await requestLanguage()} home="/dashboard" /></div></div>;
}
