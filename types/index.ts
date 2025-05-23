export type FormValues<T> = {
  [K in keyof T]: T[K] | null;
};
