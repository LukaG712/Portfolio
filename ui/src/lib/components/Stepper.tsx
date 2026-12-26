export interface StepItem {
  id: string;
  title: string;
  description?: string;
}

export interface StepperProps {
  steps: StepItem[];
  activeStep: number;
  onStepClick?: (index: number) => void;
}

export function Stepper({ steps, activeStep, onStepClick }: StepperProps) {
  return (
    <ol className="gui-stepper" aria-label="Progress steps">
      {steps.map((step, index) => {
        const isCurrent = index === activeStep;
        const isDone = index < activeStep;
        return (
          <li
            key={step.id}
            aria-current={isCurrent ? "step" : undefined}
            className={`gui-step ${isDone ? "gui-step--done" : ""}`.trim()}
            style={onStepClick ? { cursor: "pointer" } : undefined}
            onClick={() => onStepClick?.(index)}
          >
            <span className="gui-step-num" aria-hidden="true">
              {isDone ? "✓" : index + 1}
            </span>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 13.5, fontWeight: 600 }}>{step.title}</div>
              {step.description && (
                <div style={{ fontSize: 12, color: "var(--ui-ink-muted)" }}>
                  {step.description}
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
