import { AdvancedShowcases } from "./showcases/AdvancedShowcases";
import { DisplayFeedbackShowcases } from "./showcases/DisplayFeedbackShowcases";
import { HeroMotionShowcases } from "./showcases/HeroMotionShowcases";
import { InputsShowcases } from "./showcases/InputsShowcases";
import { NavigationShowcases } from "./showcases/NavigationShowcases";
import { OverlaysShowcases } from "./showcases/OverlaysShowcases";

export function ComponentShowcases() {
  return (
    <>
      <NavigationShowcases />
      <HeroMotionShowcases />
      <InputsShowcases />
      <DisplayFeedbackShowcases />
      <OverlaysShowcases />
      <AdvancedShowcases />
    </>
  );
}
