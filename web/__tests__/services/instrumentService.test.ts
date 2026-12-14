import { describe, it, expect } from '@jest/globals';
import * as insServ from '../../lib/services/instrumentService';
import { 
  prismaMock, 
  TEST_USER, 
  TEST_ID,
  TEST_NAME,
  TEST_QUERY,
  TEST_TYPE,
} from '../../prisma/clientMock';

const TEST_SERIAL = "serial";

// While this will make the test a bit more brittle if the underlying implementation 
// changes, recreating the expected argument to the prisma functions ensures that
// each parameter is slotted in correctly by the service. This is particularly
// important given that everything should be scoped to the logged in user.

describe('instrumentService', () => {
  it('finds all instruments', async () => {
    const inst = await insServ.getAll(TEST_USER, TEST_QUERY);
    expect(prismaMock.instrument.findMany).toHaveBeenCalledWith({
      ...TEST_QUERY,
      where: {
        ownerId: TEST_USER,
      },
    });
  });
  
  it('finds a specific instrument by id', async () => {
    const inst = await insServ.getById(TEST_USER, TEST_ID, TEST_QUERY);
    
    expect(prismaMock.instrument.findUnique).toHaveBeenCalledWith({
      ...TEST_QUERY,
      where: {
        id: TEST_ID,
        ownerId: TEST_USER,
      },
    })
  });
  
  it('searches for instruments by name', async () => {
    const insts = await insServ.searchByName(TEST_USER, TEST_NAME, TEST_QUERY);
    
    expect(prismaMock.instrument.findMany).toHaveBeenCalledWith({
      ...TEST_QUERY,
      where: {
        ownerId: TEST_USER,
        name: {
          contains: TEST_NAME,
        },
      },
    });
  });
  
  it('creates an instrument with an existing instrument type', async () => {
    
    const tNow = Date.now();
    
    prismaMock.instrumentType.findFirst.mockResolvedValue({
      name: TEST_TYPE,
      id: TEST_ID,
      features: [{id: 1}, {id: 2}], // This should test that features from a type get added.
    })
    
    const inst = await insServ.create(
      TEST_USER, 
      TEST_SERIAL,
      TEST_NAME,
      TEST_TYPE, // This is the instrument type
      tNow,
      [], // No features specifically listed here, will test that elsewhere
      TEST_QUERY);
    
    expect(prismaMock.instrument.create).toHaveBeenCalledWith({
      ...TEST_QUERY,
      data: {
        serial: TEST_SERIAL,
        name: TEST_NAME,
        owner: { connect: { id: TEST_USER } },
        purchased: tNow,
        insType: { connect: { id: TEST_ID } },
        features: {
          connect: [{ id: 1 } , { id: 2}],
          create: [],
        },
      }
    });
  });
  
  it('creates an instrument with a new instrument type', async () => {
    const tNow = Date.now();
    
    prismaMock.instrumentType.findFirst.mockResolvedValue(null);
    prismaMock.feature.findFirst.mockImplementation((args) => {
      if (args.where.name === "f1") {
        return {
          id: TEST_ID,
          name: "f1",
        };
      } else {
        return null;
      }
    });
    
    const inst = await insServ.create(
      TEST_USER, 
      TEST_SERIAL,
      TEST_NAME,
      TEST_TYPE,
      tNow,
      ["f1", "f2"], // This should test feature search and creation
      TEST_QUERY);
    
    expect(prismaMock.instrument.create).toHaveBeenCalledWith({
      ...TEST_QUERY,
      data: {
        serial: TEST_SERIAL,
        name: TEST_NAME,
        owner: { connect: { id: TEST_USER } },
        purchased: tNow,
        insType: { create: { name: TEST_TYPE, owner: { connect: { id: TEST_USER } } } },
        features: {
          connect: [{ id: TEST_ID }],
          create: [{name: "f2", description: "", owner: { connect: {id: TEST_USER } } } ],
        },
      }
    });
  });
  
  it('updates an instrument with new data', async () => {
    const tNow = Date.now();
    
    prismaMock.feature.findFirst.mockImplementation((args) => {
      if (args.where.name === "f1") {
        return {
          id: TEST_ID,
          name: "f1",
        };
      } else {
        return null;
      }
    });
    
    const inst = await insServ.update(
      TEST_USER, 
      TEST_ID,
      TEST_NAME,
      tNow,
      ["f1", "f2"], // This should test feature search and creation
      TEST_QUERY);
    
    expect(prismaMock.instrument.update).toHaveBeenCalledWith({
      ...TEST_QUERY,
      where: {
        id: TEST_ID,
        ownerId: TEST_USER,
      },
      data: {
        name: TEST_NAME,
        purchased: tNow,
        features: {
          connect: [{ id: TEST_ID }],
          create: [{name: "f2", description: "", owner: { connect: {id: TEST_USER } } } ],
        },
      }
    });
  });
  
  it('does not override features when none are give', async () => {
    const tNow = Date.now();
    
    prismaMock.feature.findFirst.mockImplementation((args) => {
      if (args.where.name === "f1") {
        return {
          id: TEST_ID,
          name: "f1",
        };
      } else {
        return null;
      }
    });
    
    const inst = await insServ.update(
      TEST_USER, 
      TEST_ID,
      TEST_NAME,
      tNow,
      [],
      TEST_QUERY);
    
    expect(prismaMock.instrument.update).toHaveBeenCalledWith({
      ...TEST_QUERY,
      where: {
        id: TEST_ID,
        ownerId: TEST_USER,
      },
      data: {
        name: TEST_NAME,
        purchased: tNow,
      }
    });
  });
  
  it('does not call update when there is nothing to update', async () => {
    
    prismaMock.feature.findFirst.mockImplementation((args) => {
      if (args.where.name === "f1") {
        return {
          id: TEST_ID,
          name: "f1",
        };
      } else {
        return null;
      }
    });
    
    try {
      await insServ.update(
          TEST_USER, 
          TEST_ID,
          undefined,
          undefined,
          [],
          TEST_QUERY
      );
    } catch(error) {
      expect(error)
    }
    
    expect(prismaMock.instrument.update).not.toHaveBeenCalled();
  });
  
  it('deletes an instrument', async () => {
    const inst = await insServ.rm(TEST_USER, TEST_ID, TEST_QUERY);
    
    expect(prismaMock.instrument.delete).toHaveBeenCalledWith({
      ...TEST_QUERY,
      where: {
        id: TEST_ID,
        ownerId: TEST_USER,
      },
    });
  });
});
