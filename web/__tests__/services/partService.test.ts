import { describe, it, expect } from '@jest/globals';
import * as PtServ from '../../lib/services/partService';
import { 
  prismaMock, 
  TEST_USER, 
  TEST_ID,
  TEST_NAME,
  TEST_QUERY,
  TEST_TYPE,
  TEST_DESC,
} from '../../prisma/clientMock';

// While this will make the test a bit more brittle if the underlying implementation 
// changes, recreating the expected argument to the prisma functions ensures that
// each parameter is slotted in correctly by the service. This is particularly
// important given that everything should be scoped to the logged in user.

const TEST_NUM = 42;

describe('partService', () => {
  it('finds all parts', async () => {
    const inst = await PtServ.getAll(TEST_USER, TEST_QUERY);
    expect(prismaMock.part.findMany).toHaveBeenCalledWith({
      ...TEST_QUERY,
      where: {
        ownerId: TEST_USER,
      },
    });
  });
  
  it('finds a specific part by id', async () => {
    const inst = await PtServ.getById(TEST_USER, TEST_ID, TEST_QUERY);
    
    expect(prismaMock.part.findUnique).toHaveBeenCalledWith({
      ...TEST_QUERY,
      where: {
        id: TEST_ID,
        ownerId: TEST_USER,
      },
    })
  });
  
  it('searches for parts by name', async () => {
    const insts = await PtServ.searchByName(TEST_USER, TEST_NAME, TEST_QUERY);
    
    expect(prismaMock.part.findMany).toHaveBeenCalledWith({
      ...TEST_QUERY,
      where: {
        ownerId: TEST_USER,
        name: {
          contains: TEST_NAME,
        },
      },
    });
  });
  
  it('creates a part with an existing part type', async () => {
    
    prismaMock.partType.findFirst.mockResolvedValue({
      name: TEST_TYPE,
      id: TEST_ID,
    });
    
    const inst = await PtServ.create(
      TEST_USER, 
      TEST_NAME,
      TEST_DESC,
      TEST_NUM,
      TEST_TYPE, // This is the part type
      TEST_QUERY);
    
    expect(prismaMock.part.create).toHaveBeenCalledWith({
      ...TEST_QUERY,
      data: {
        name: TEST_NAME,
        owner: { connect: { id: TEST_USER } },
        description: TEST_DESC,
        partType: { connect: { id: TEST_ID } },
        number: TEST_NUM
      }
    });
  });
  
  it('creates a part with a new part type', async () => {
    const tNow = Date.now();
    
    prismaMock.partType.findFirst.mockResolvedValue(null);
    
    const inst = await PtServ.create(
      TEST_USER, 
      TEST_NAME,
      TEST_DESC,
      TEST_NUM,
      TEST_TYPE,
      TEST_QUERY);
    
    expect(prismaMock.part.create).toHaveBeenCalledWith({
      ...TEST_QUERY,
      data: {
        name: TEST_NAME,
        owner: { connect: { id: TEST_USER } },
        description: TEST_DESC,
        // The part type gets created with a blank description.
        partType: { create: { name: TEST_TYPE, description: "", owner: { connect: { id: TEST_USER } } } },
        number: TEST_NUM,
      }
    });
  });
  
  it('updates a part with new data', async () => {
    
    const inst = await PtServ.update(
      TEST_USER, 
      TEST_ID,
      TEST_NAME,
      TEST_DESC,
      TEST_NUM,
      TEST_QUERY);
    
    expect(prismaMock.part.update).toHaveBeenCalledWith({
      ...TEST_QUERY,
      where: {
        id: TEST_ID,
        ownerId: TEST_USER,
      },
      data: {
        name: TEST_NAME,
        description: TEST_DESC,
        number: TEST_NUM,
      }
    });
  });
  
  it('does not call update when there is nothing to update', async () => {
    
    try {
      await PtServ.update(
          TEST_USER, 
          TEST_ID,
          undefined,
          undefined,
          undefined,
          TEST_QUERY
      );
    } catch(error) {
      expect(error)
    }
    
    expect(prismaMock.part.update).not.toHaveBeenCalled();
  });
  
  it('deletes an part', async () => {
    const inst = await PtServ.rm(TEST_USER, TEST_ID, TEST_QUERY);
    
    expect(prismaMock.part.delete).toHaveBeenCalledWith({
      ...TEST_QUERY,
      where: {
        id: TEST_ID,
        ownerId: TEST_USER,
      },
    });
  });
});
