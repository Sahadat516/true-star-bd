import { ImportExportAggregate } from '../../catalog/category-import-export/domain/ImportExportAggregate';
import { ImportJob } from '../../catalog/category-import-export/domain/ImportJob';
import { MappingProfile } from '../../catalog/category-import-export/domain/MappingProfile';
import { FieldMapping } from '../../catalog/category-import-export/domain/FieldMapping';
import { JobLifecycle } from '../../catalog/category-import-export/domain/JobLifecycle';
import { JobVersion } from '../../catalog/category-import-export/domain/JobVersion';
import { JobId, JobType, MappingProfileId, FieldMappingId } from '../../catalog/category-import-export/domain/ValueObjects';
import { InvalidMappingProfile, LifecycleViolation } from '../../catalog/category-import-export/domain/ImportExportErrors';

describe('ImportExportAggregate', () => {
  it('should detect duplicate target mapping fields', () => {
    const field1 = new FieldMapping(new FieldMappingId('f1'), 'src1', 'targetA');
    const field2 = new FieldMapping(new FieldMappingId('f2'), 'src2', 'targetA'); // Duplicate target
    const profile = new MappingProfile(new MappingProfileId('m1'), 'Profile', [field1, field2]);
    const importDetails = new ImportJob('s3://path', profile);

    expect(() => {
      new ImportExportAggregate(new JobId('1'), JobType.IMPORT, importDetails, null, new JobLifecycle(), new JobVersion());
    }).toThrow(InvalidMappingProfile);
  });

  it('should reject starting a draft job without queueing and validation', () => {
    const field1 = new FieldMapping(new FieldMappingId('f1'), 'src1', 'targetA');
    const profile = new MappingProfile(new MappingProfileId('m1'), 'Profile', [field1]);
    const importDetails = new ImportJob('s3://path', profile);

    const aggregate = new ImportExportAggregate(new JobId('1'), JobType.IMPORT, importDetails, null, new JobLifecycle(), new JobVersion());
    
    // Attempting to jump directly from DRAFT to START
    expect(() => {
      aggregate.start();
    }).toThrow(LifecycleViolation);
  });
});\n