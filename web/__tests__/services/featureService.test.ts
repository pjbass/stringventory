import { describe, it, expect } from '@jest/globals';
import * as FtServ from '../../lib/services/featureService';
import { 
  prismaMock, 
  TEST_USER, 
  TEST_ID,
  TEST_NAME,
  TEST_QUERY,
  TEST_TYPE,
} from '../../prisma/clientMock';

// While this will make the test a bit more brittle if the underlying implementation 
// changes, recreating the expected argument to the prisma functions ensures that
// each parameter is slotted in correctly by the service. This is particularly
// important given that everything should be scoped to the logged in user.

describe('featureService', () => {
  it('finds all features', async () => {
    const inst = await FtServ.getAll(TEST_USER, TEST_QUERY);
    expect(prismaMock.feature.findMany).toHaveBeenCalledWith({
      ...TEST_QUERY,
      where: {
        ownerId: TEST_USER,
      },
    });
  });
  
  it('finds a specific feature by id', async () => {
    const inst = await FtServ.getById(TEST_USER, TEST_ID, TEST_QUERY);
    
    expect(prismaMock.feature.findUnique).toHaveBeenCalledWith({
      ...TEST_QUERY,
      where: {
        id: TEST_ID,
        ownerId: TEST_USER,
      },
    })
  });
  
  it('searches for features by name', async () => {
    const insts = await FtServ.searchByName(TEST_USER, TEST_NAME, TEST_QUERY);
    
    expect(prismaMock.feature.findMany).toHaveBeenCalledWith({
      ...TEST_QUERY,
      where: {
        ownerId: TEST_USER,
        name: {
          contains: TEST_NAME,
        },
      },
    });
  });
  
  it('creates a feature', async () => {
    
    const inst = await FtServ.create(
      TEST_USER, 
      TEST_NAME,
      TEST_TYPE, // Anything will do for the description.
      TEST_QUERY);
    
    expect(prismaMock.feature.create).toHaveBeenCalledWith({
      ...TEST_QUERY,
      data: {
        name: TEST_NAME,
        owner: { connect: { id: TEST_USER } },
        description: TEST_TYPE,
      }
    });
  });
  
  it('updates a feature with new data', async () => {
    
    const inst = await FtServ.update(
      TEST_USER, 
      TEST_ID,
      TEST_NAME,
      TEST_TYPE,
      TEST_QUERY);
    
    expect(prismaMock.feature.update).toHaveBeenCalledWith({
      ...TEST_QUERY,
      where: {
        id: TEST_ID,
        ownerId: TEST_USER,
      },
      data: {
        name: TEST_NAME,
        description: TEST_TYPE,
      }
    });
  });
  
  
  it('does not call update when there is nothing to update', async () => {
    
    try {
      await FtServ.update(
          TEST_USER, 
          TEST_ID,
          undefined,
          undefined,
          TEST_QUERY
      );
    } catch(error) {
      expect(error)
    }
    
    expect(prismaMock.feature.update).not.toHaveBeenCalled();
  });
  
  it('deletes an feature', async () => {
    const inst = await FtServ.rm(TEST_USER, TEST_ID, TEST_QUERY);
    
    expect(prismaMock.feature.delete).toHaveBeenCalledWith({
      ...TEST_QUERY,
      where: {
        id: TEST_ID,
        ownerId: TEST_USER,
      },
    });
  });
});
