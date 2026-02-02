import { PERMISSIONS } from "../constants/permissions";

export type Permission = typeof PERMISSIONS extends infer P
  ? {
      [K in keyof P]: P[K] extends string
        ? P[K]
        : P[K] extends Record<string, any>
          ? {
              [K2 in keyof P[K]]: P[K][K2] extends string
                ? P[K][K2]
                : P[K][K2] extends Record<string, any>
                  ? {
                      [K3 in keyof P[K][K2]]: P[K][K2][K3] extends string
                        ? P[K][K2][K3]
                        : never;
                    }[keyof P[K][K2]]
                  : never;
            }[keyof P[K]]
          : never;
    }[keyof P]
  : never;
