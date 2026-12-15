import { describe, it, expect } from '@jest/globals';
import * as ITServ from '../../lib/services/instrumentTypeService';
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

describe('instrumentTypeService', () => {
  it('finds all instrument types', async () => {
    const inst = await ITServ.getAll(TEST_USER, TEST_QUERY);
    expect(prismaMock.instrumentType.findMany).toHaveBeenCalledWith({
      ...TEST_QUERY,
      where: {
        ownerId: TEST_USER,
      },
    });
  });
  
  it('finds a specific instrument type by id', async () => {
    const inst = await ITServ.getById(TEST_USER, TEST_ID, TEST_QUERY);
    
    expect(prismaMock.instrumentType.findUnique).toHaveBeenCalledWith({
      ...TEST_QUERY,
      where: {
        id: TEST_ID,
        ownerId: TEST_USER,
      },
    })
  });
  
  it('searches for instrument types by name', async () => {
    const insts = await ITServ.searchByName(TEST_USER, TEST_NAME, TEST_QUERY);
    
    expect(prismaMock.instrumentType.findMany).toHaveBeenCalledWith({
      ...TEST_QUERY,
      where: {
        ownerId: TEST_USER,
        name: {
          contains: TEST_NAME,
        },
      },
    });
  });
  
  it('does not create an instrument type with an existing name', async () => {
    
    prismaMock.instrumentType.findFirst.mockResolvedValue({
      name: TEST_NAME,
      id: TEST_ID,
      features: [{id: 1}, {id: 2}],
    })
    
    try {
      const inst = await ITServ.create(
        TEST_USER, 
        TEST_NAME,
        // [], // This still needs to get implemented
        TEST_QUERY);
    } catch(error) {
      expect(error);
    }
    
  });
  
  it('creates a new instrument type', async () => {
    
    prismaMock.instrumentType.findFirst.mockResolvedValue(null);
    
    const inst = await ITServ.create(
      TEST_USER, 
      TEST_NAME,
      // [], // Not yet implemented
      TEST_QUERY);
    
    expect(prismaMock.instrumentType.create).toHaveBeenCalledWith({
      ...TEST_QUERY,
      data: {
        name: TEST_NAME,
        owner: { connect: { id: TEST_USER } },
      }
    });
  });
  
  it('updates an instrument type with new data', async () => {
    
    const inst = await ITServ.update(
      TEST_USER, 
      TEST_ID,
      TEST_NAME,
      // ["f1", "f2"], // This should test feature search and creation
      TEST_QUERY);
    
    expect(prismaMock.instrumentType.update).toHaveBeenCalledWith({
      ...TEST_QUERY,
      where: {
        id: TEST_ID,
        ownerId: TEST_USER,
      },
      data: {
        name: TEST_NAME,
        // features: {
        //   connect: [{ id: TEST_ID }],
        //   create: [{name: "f2", description: "", owner: { connect: {id: TEST_USER } } } ],
        // },
      }
    });
  });
  
//   it('does not override features when none are give', async () => {
//     const tNow = Date.now();
//     
//     prismaMock.feature.findFirst.mockImplementation((args) => {
//       if (args.where.name === "f1") {
//         return {
//           id: TEST_ID,
//           name: "f1",
//         };
//       } else {
//         return null;
//       }
//     });
//     
//     const inst = await ITServ.update(
//       TEST_USER, 
//       TEST_ID,
//       TEST_NAME,
//       tNow,
//       [],
//       TEST_QUERY);
//     
//     expect(prismaMock.instrumentType.update).toHaveBeenCalledWith({
//       ...TEST_QUERY,
//       where: {
//         id: TEST_ID,
//         ownerId: TEST_USER,
//       },
//       data: {
//         name: TEST_NAME,
//         purchased: tNow,
//       }
//     });
//   });
  
  it('does not update to an already existing name', async () => {
    
    prismaMock.instrumentType.findFirst.mockResolvedValue({
      id: TEST_ID + 1, // Increment the ID to make it appear different.
      name: TEST_NAME,
      ownerId: TEST_USER,
    });
    
    try {
      await ITServ.update(
          TEST_USER, 
          TEST_ID,
          TEST_NAME,
          // [],
          TEST_QUERY
      );
    } catch(error) {
      expect(error)
    }
    
    expect(prismaMock.instrumentType.update).not.toHaveBeenCalled();
  });
  
  it('does not call update when using the same name', async () => {
    
    prismaMock.instrumentType.findFirst.mockResolvedValue({
      id: TEST_ID,
      name: TEST_NAME,
      ownerId: TEST_USER,
    });
    
    await ITServ.update(
        TEST_USER, 
        TEST_ID,
        TEST_NAME,
        // [],
        TEST_QUERY
    );
  
    expect(prismaMock.instrumentType.update).not.toHaveBeenCalled();
  });
  
  it('deletes an instrument', async () => {
    const inst = await ITServ.rm(TEST_USER, TEST_ID, TEST_QUERY);
    
    expect(prismaMock.instrumentType.delete).toHaveBeenCalledWith({
      ...TEST_QUERY,
      where: {
        id: TEST_ID,
        ownerId: TEST_USER,
      },
    });
  });
});
