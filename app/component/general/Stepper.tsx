export interface Step {
  title: string;
  description: string;
}

interface StepperProps {
  steps: Step[];
  currentStep: number;
  className?: string;
}

export function Stepper({ steps, currentStep, className }: StepperProps) {
  return (
    <div className={`w-full ${className || ""}`}>
      <div className="flex items-start">
        {steps.map((step, index) => {
          const stepNumber = index + 1;
          const isActive = stepNumber === currentStep;
          const isCompleted = stepNumber < currentStep;
          const isLast = index === steps.length - 1;

          // Circle classes
          let circleClasses =
            "w-10 h-10 rounded-full flex items-center justify-center text-base font-medium border-2 flex-shrink-0";
          if (isActive) {
            circleClasses += "border border-primary1 text-primary1";
          } else if (isCompleted) {
            circleClasses += " bg-primary1 border-primary1 text-white";
          } else {
            circleClasses += " bg-white border-gray-300 text-gray-400";
          }

          // Title classes
          let titleClasses = "text-base font-semibold leading-tight";
          if (isActive) {
            titleClasses += " text-primary1";
          } else if (isCompleted) {
            titleClasses += " text-neutral1";
          } else {
            titleClasses += " text-gray-400";
          }

          // Description classes
          let descriptionClasses = "text-sm mt-1 leading-relaxed";
          if (isActive) {
            descriptionClasses += " text-neutral3";
          } else if (isCompleted) {
            descriptionClasses += " text-neutral3";
          } else {
            descriptionClasses += " text-neutral3";
          }

          return (
            <div key={index} className="flex items-start flex-1">
              <div className="flex flex-col items-start w-full">
                {/* Circle with connecting line container */}
                <div className="flex items-center w-full ml-[40px] md:ml-[70px]">
                  {/* Circle */}
                  <div className={circleClasses}>
                    {isCompleted ? (
                      <svg
                        className="w-5 h-5"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    ) : (
                      stepNumber
                    )}
                  </div>

                  {/* Connector Line */}
                  {!isLast && (
                    <div className="flex-1 h-px bg-gray-300 ml-4 mr-4" />
                  )}
                </div>

                {/* Step Content */}
                <div className="mt-4 max-w-48 text-center">
                  <h3 className={titleClasses}>{step.title}</h3>
                  <p className={descriptionClasses}>{step.description}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
