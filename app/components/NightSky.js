import StarField from './StarField';
import CrescentMoon from './CrescentMoon';

export default function NightSky() {
  return (
    <div className="night-sky" aria-hidden="true">
      <div className="night-sky-gradient" />
      <StarField />
      <CrescentMoon />
    </div>
  );
}
