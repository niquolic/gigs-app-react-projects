import type { Member } from "../../lib/api";
import type { Messages } from "../../lib/messages";
import FollowButton from "./follow-button";
import MemberRow from "./member-row";

/** Members that can be followed from the list. */
export default function MemberList({ members, onFollowChange, labels }: { members: Member[]; onFollowChange: () => void; labels: Messages }) {
  return (
    <ul>{members.map(({ login, totalGigs, followed }) => (
      <MemberRow key={login} login={login} detail={`${totalGigs} ${totalGigs === 1 ? labels.gigCountOne : labels.gigCount}`} action={<FollowButton login={login} followed={followed} onChange={onFollowChange} labels={labels} />} />
    ))}</ul>
  );
}
