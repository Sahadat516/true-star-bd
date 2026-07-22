import { ThemeAggregate } from '../../store-theme/domain/ThemeAggregate';
import { ThemeProfile, ThemeConfiguration, ThemeMetadata, ThemeToken, ThemeVariable, ThemeState } from '../../store-theme/domain/ValueObjects';
import { ThemeValidationService } from '../../store-theme/domain/ThemeValidationService';
import { ThemePolicy } from '../../store-theme/domain/ThemePolicy';
import { ThemeValidationFailed, InvalidThemeToken } from '../../store-theme/domain/ThemeErrors';

describe('Store Theme Foundation Domain Tests', () => {
  const validationService = new ThemeValidationService(new ThemePolicy());

  it('creates a valid theme and generates initial version tracker', () => {
    const config = new ThemeConfiguration(
      [new ThemeToken('color.primary', '#000000', 'Color')],
      [new ThemeVariable('button.bg', 'color.primary')]
    );
    const profile = new ThemeProfile('template-dark', config, new ThemeMetadata('My Custom Dark'));
    
    const agg = ThemeAggregate.create('theme1', 'store1', profile, validationService);
    expect(agg.state).toBe(ThemeState.Draft);
    expect(agg.versions.length).toBe(1);
  });

  it('rejects duplicate token declarations', () => {
    const config = new ThemeConfiguration([
      new ThemeToken('color.primary', '#000000', 'Color'),
      new ThemeToken('color.primary', '#FFFFFF', 'Color')
    ]);
    const profile = new ThemeProfile('template-dark', config, new ThemeMetadata('Test'));
    
    expect(() => {
      ThemeAggregate.create('theme1', 'store1', profile, validationService);
    }).toThrow(InvalidThemeToken);
  });

  it('prevents mapping a variable to an undefined token', () => {
    const config = new ThemeConfiguration(
      [new ThemeToken('color.primary', '#000000', 'Color')],
      [new ThemeVariable('button.bg', 'color.secondary')] // undefined
    );
    const profile = new ThemeProfile('template-dark', config, new ThemeMetadata('Test'));
    
    expect(() => {
      ThemeAggregate.create('theme1', 'store1', profile, validationService);
    }).toThrow(InvalidThemeToken);
  });

  it('prevents overriding reserved system tokens', () => {
    const config = new ThemeConfiguration([
      new ThemeToken('system.font.primary', 'Comic Sans', 'Typography')
    ]);
    const profile = new ThemeProfile('template-dark', config, new ThemeMetadata('Test'));
    
    expect(() => {
      ThemeAggregate.create('theme1', 'store1', profile, validationService);
    }).toThrow(ThemeValidationFailed);
  });

  it('activates theme successfully', () => {
    const config = new ThemeConfiguration();
    const profile = new ThemeProfile('template-dark', config, new ThemeMetadata('Test'));
    const agg = ThemeAggregate.create('theme1', 'store1', profile, validationService);
    
    agg.activate();
    expect(agg.state).toBe(ThemeState.Active);
    expect(agg.currentVersion).toBe(2);
  });
});
