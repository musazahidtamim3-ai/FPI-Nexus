import { Counter } from "../models/counter.model";

const getNextSequence = async (key: string): Promise<number> => {
  const counter = await Counter.findByIdAndUpdate(
    key,
    { $inc: { seq: 1 } },
    { returnDocument: "after", upsert: true }
  );
  return counter.seq;
};

export const generateStudentId = async (
  departmentCode: string,
  year = new Date().getFullYear()
): Promise<string> => {
  const normalizedCode = departmentCode.trim().toUpperCase();
  const seq = await getNextSequence(`student:${normalizedCode}:${year}`);
  return `FPI-S-${normalizedCode}-${year}-${String(seq).padStart(4, "0")}`;
};

export const generateTeacherId = async (
  departmentCode: string
): Promise<string> => {
  const normalizedCode = departmentCode.trim().toUpperCase();
  const seq = await getNextSequence(`teacher:${normalizedCode}`);
  return `FPI-T-${normalizedCode}-${String(seq).padStart(4, "0")}`;
};
