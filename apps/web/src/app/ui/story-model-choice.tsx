import type { ReactNode } from "react";
import type { Messages } from "../../lib/messages";
import { isFreeModel, STORY_MODELS, type StoryModel } from "../../lib/story-image";
import type { Theme } from "../../lib/theme";
import OptionCards from "./option-cards";

const LABELS = { ticket: "storyTicket", stack: "storyStack", lineup: "storyLineup", figures: "storyFigures" } as const satisfies Record<StoryModel, keyof Messages>;

const BAR = "h-2.5";
/** Rough drawing of each model, in the colours of the image. */
const SAMPLES: Record<StoryModel, ReactNode> = {
  ticket: <span className="grid h-20 place-items-center bg-pink"><span className="grid h-14 w-12 -rotate-3 content-end gap-1 bg-yellow p-1.5"><span className="h-1 bg-ink" /><span className="h-1 bg-ink" /><span className="h-1 w-2/3 bg-ink" /></span></span>,
  stack: <span className="grid h-20 content-center gap-1.5 bg-page px-5"><span className={`${BAR} bg-yellow`} /><span className={`${BAR} bg-pink`} /><span className={`${BAR} bg-sky`} /><span className={`${BAR} bg-mint`} /></span>,
  lineup: <span className="grid h-20 content-end justify-items-center gap-1.5 bg-red"><span className="h-3.5 w-20 bg-ink" /><span className="h-2.5 w-14 bg-ink" /><span className="h-1.5 w-10 bg-ink" /><span className="h-4 w-full bg-ink" /></span>,
  figures: <span className="grid h-20 grid-cols-2 content-center gap-1.5 bg-mint px-5"><span className="h-5 bg-yellow" /><span className="h-5 bg-pink" /><span className="h-5 bg-sky" /><span className="h-5 bg-lavender" /></span>,
};

type StoryModelChoiceProps = { value: StoryModel; theme: Theme; onChange: (model: StoryModel) => void; premium: boolean; labels: Messages };

export default function StoryModelChoice({ theme, labels, ...props }: StoryModelChoiceProps) {
  const options = STORY_MODELS.map((model) => ({ value: model, label: labels[LABELS[model]], premium: !isFreeModel(model), sample: <span className="block" data-theme={theme}>{SAMPLES[model]}</span> }));
  return <OptionCards {...props} name="story-model" legend={labels.storyModel} options={options} labels={labels} />;
}
