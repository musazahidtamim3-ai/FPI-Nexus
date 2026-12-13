export interface GradeEvaluation {
  percentage: number;
  grade: string;
  gradePoint: number;
  isPassed: boolean;
}

const GRADE_SCALE: Array<{
  minPercentage: number;
  grade: string;
  gradePoint: number;
}> = [
  { minPercentage: 80, grade: "A+", gradePoint: 4.0 },
  { minPercentage: 75, grade: "A", gradePoint: 3.75 },
  { minPercentage: 70, grade: "A-", gradePoint: 3.5 },
  { minPercentage: 65, grade: "B+", gradePoint: 3.25 },
  { minPercentage: 60, grade: "B", gradePoint: 3.0 },
  { minPercentage: 55, grade: "B-", gradePoint: 2.75 },
  { minPercentage: 50, grade: "C+", gradePoint: 2.5 },
  { minPercentage: 45, grade: "C", gradePoint: 2.25 },
  { minPercentage: 40, grade: "D", gradePoint: 2.0 },
];

export const calculateGradeAndGpa = (
  obtainedMarks: number,
  totalMarks: number,
  passMarks = totalMarks * 0.4
): GradeEvaluation => {
  const rawPercentage = (obtainedMarks / totalMarks) * 100;
  const percentage = Number(rawPercentage.toFixed(2));

  if (obtainedMarks < passMarks || percentage < 40) {
    return {
      percentage,
      grade: "F",
      gradePoint: 0.0,
      isPassed: false,
    };
  }

  const matched = GRADE_SCALE.find((band) => percentage >= band.minPercentage);
  if (!matched) {
    return {
      percentage,
      grade: "F",
      gradePoint: 0.0,
      isPassed: false,
    };
  }

  return {
    percentage,
    grade: matched.grade,
    gradePoint: matched.gradePoint,
    isPassed: true,
  };
};
