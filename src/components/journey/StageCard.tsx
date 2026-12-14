import { PhoneFrame } from "@/components/ui/PhoneFrame";
import { MockScreen } from "./MockScreen";
import type { JourneyStage } from "./journey.config";

/**
 * Left half of the demo (§10.2): the phone showing the current stage's screen.
 * `fromScore` is the score shown before this stage, so numbers and bars move
 * from it instead of starting cold.
 */
export function StageCard({
  stage,
  fromScore,
}: {
  stage: JourneyStage;
  fromScore?: number;
}) {
  return (
    <PhoneFrame className="max-w-[210px]">
      <div key={stage.id} className="stage-in h-full">
        <MockScreen stage={stage} fromScore={fromScore} />
      </div>
    </PhoneFrame>
  );
}
