/* Data the list stories share. */

export interface Person {
  id: number;
  name: string;
  role: string;
  email: string;
}

function person(name: string, role: string, index: number): Person {
  const user = name.toLowerCase().replace(' ', '.');
  return { id: index + 1, name, role, email: `${user}@example.com` };
}

export const PEOPLE: readonly Person[] = [
  person('Lucia Paredes', 'Finance lead', 0),
  person('Marco Quispe', 'Accountant', 1),
  person('Rosa Huaman', 'Treasury analyst', 2),
  person('Diego Salazar', 'Auditor', 3),
  person('Camila Rojas', 'Payroll specialist', 4),
  person('Andres Flores', 'Tax advisor', 5),
  person('Valeria Mendoza', 'Controller', 6),
  person('Jorge Castillo', 'Billing clerk', 7),
];

export function manyPeople(count: number, from = 0): Person[] {
  return Array.from({ length: count }, (_, offset) => {
    const index = from + offset;
    const base = PEOPLE[index % PEOPLE.length];
    return person(
      `${base?.name ?? 'Person'} ${index + 1}`,
      base?.role ?? 'Member',
      index,
    );
  });
}

export const muted =
  'font-size: 0.875rem; line-height: 1.375rem; color: var(--andes-color-muted-foreground);';

/** A stack of examples with air between them. */
export const stack =
  'display: flex; flex-direction: column; gap: 1.5rem; max-width: 36rem;';
