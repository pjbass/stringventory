import { PrismaClient } from "../generated/prisma/client";
import { mockDeep, mockReset, DeepMockProxy } from "jest-mock-extended";

import prisma from "../lib/prisma";

jest.mock("../lib/prisma", () => ({
  __esModule: true,
  default: mockDeep<PrismaClient>(),
}));

beforeEach(() => {
  mockReset(prismaMock);
});

export const TEST_USER = "testUser";
export const TEST_ID = 1;
export const TEST_NAME = "testName";
export const TEST_QUERY = {select: {id: true, something: true}};
export const TEST_TYPE = "testType";
export const TEST_DESC = "description";

export const prismaMock = prisma as unknown as DeepMockProxy<PrismaClient>;
