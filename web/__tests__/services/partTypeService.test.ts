import { describe, it, expect } from '@jest/globals';
import * as PtTServ from '../../lib/services/partTypeService';
import { 
  prismaMock, 
  TEST_USER, 
  TEST_ID,
  TEST_NAME,
  TEST_QUERY,
  TEST_TYPE,
  TEST_DESC,
} from '../../prisma/clientMock';

const TEST_SERIAL = "serial";

// While this will make the test a bit more brittle if the underlying implementation 
// changes, recreating the expected argument to the prisma functions ensures that
// each parameter is slotted in correctly by the service. This is particularly
// important given that everything should be scoped to the logged in user.

describe('partTypeService', () => {
  it('finds all part types', async () => {
    const inst = await PtTServ.getAll(TEST_USER, TEST_QUERY);
    expect(prismaMock.partType.findMany).toHaveBeenCalledWith({
      ...TEST_QUERY,
      where: {
        ownerId: TEST_USER,
      },
    });
  });
  
  it('finds a specific part type by id', async () => {
    const inst = await PtTServ.getById(TEST_USER, TEST_ID, TEST_QUERY);
    
    expect(prismaMock.partType.findUnique).toHaveBeenCalledWith({
      ...TEST_QUERY,
      where: {
        id: TEST_ID,
        ownerId: TEST_USER,
      },
    })
  });
  
  it('searches for part types by name', async () => {
    const insts = await PtTServ.searchByName(TEST_USER, TEST_NAME, TEST_QUERY);
    
    expect(prismaMock.partType.findMany).toHaveBeenCalledWith({
      ...TEST_QUERY,
      where: {
        ownerId: TEST_USER,
        name: {
          contains: TEST_NAME,
        },
      },
    });
  });
  
  it('does not create a part type with an existing name', async () => {
    
    prismaMock.partType.findFirst.mockResolvedValue({
      name: TEST_NAME,
      id: TEST_ID,
    })
    
    try {
      const inst = await PtTServ.create(
        TEST_USER, 
        TEST_NAME,
        TEST_DESC,
        TEST_QUERY);
    } catch(error) {
      expect(error);
    }
    
    expect(prismaMock.partType.create).not.toHaveBeenCalled();
  });
  
  it('creates a new part type', async () => {
    
    prismaMock.partType.findFirst.mockResolvedValue(null);
    
    const inst = await PtTServ.create(
      TEST_USER, 
      TEST_NAME,
      TEST_DESC,
      TEST_QUERY);
    
    expect(prismaMock.partType.create).toHaveBeenCalledWith({
      ...TEST_QUERY,
      data: {
        name: TEST_NAME,
        description: TEST_DESC,
        owner: { connect: { id: TEST_USER } },
      }
    });
  });
  
  it('updates a part type with new data', async () => {
    
    const inst = await PtTServ.update(
      TEST_USER, 
      TEST_ID,
      TEST_NAME,
      TEST_DESC,
      TEST_QUERY);
    
    expect(prismaMock.partType.update).toHaveBeenCalledWith({
      ...TEST_QUERY,
      where: {
        id: TEST_ID,
        ownerId: TEST_USER,
      },
      data: {
        name: TEST_NAME,
        description: TEST_DESC,
      }
    });
  });
  
  it('does not update to an already existing name', async () => {
    
    prismaMock.partType.findFirst.mockResolvedValue({
      id: TEST_ID + 1, // Increment the ID to make it appear different.
      name: TEST_NAME,
      description: TEST_DESC,
      ownerId: TEST_USER,
    });
    
    try {
      await PtTServ.update(
          TEST_USER, 
          TEST_ID,
          TEST_NAME,
          TEST_DESC,
          TEST_QUERY
      );
    } catch(error) {
      expect(error)
    }
    
    expect(prismaMock.partType.update).not.toHaveBeenCalled();
  });
  
  it('does not call update when using the same name and description', async () => {
    
    prismaMock.partType.findFirst.mockResolvedValue({
      id: TEST_ID,
      name: TEST_NAME,
      description: TEST_DESC,
      ownerId: TEST_USER,
    });
    
    try {
      await PtTServ.update(
          TEST_USER, 
          TEST_ID,
          TEST_NAME,
          TEST_DESC,
          TEST_QUERY
      );
    } catch (error) {
      expect(error);
    }
  
    expect(prismaMock.partType.update).not.toHaveBeenCalled();
  });
  
  it('does not call update when name and description are undefined', async () => {
    
    prismaMock.partType.findFirst.mockResolvedValue({
      id: TEST_ID,
      name: TEST_NAME,
      description: TEST_DESC,
      ownerId: TEST_USER,
    });
    
    try {
      await PtTServ.update(
          TEST_USER, 
          TEST_ID,
          undefined,
          undefined,
          TEST_QUERY
      );
    } catch (error) {
      expect(error);
    }
  
    expect(prismaMock.partType.update).not.toHaveBeenCalled();
  });
  
  it('deletes a part', async () => {
    const inst = await PtTServ.rm(TEST_USER, TEST_ID, TEST_QUERY);
    
    expect(prismaMock.partType.delete).toHaveBeenCalledWith({
      ...TEST_QUERY,
      where: {
        id: TEST_ID,
        ownerId: TEST_USER,
      },
    });
  });
});
