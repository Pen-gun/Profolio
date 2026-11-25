import { certifications, education } from "../data/education";

export function Education() {
  return (
    <div className="grid gap-8 sm:grid-cols-2">
      <div>
        <h3 className="font-sans text-base font-semibold tracking-normal">Education</h3>
        <p className="mt-2">{education.degree}</p>
        <p className="text-muted-foreground">{education.school}</p>
      </div>
      <div>
        <h3 className="font-sans text-base font-semibold tracking-normal">Courses</h3>
        <ul className="mt-2 space-y-1">
          {certifications.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
