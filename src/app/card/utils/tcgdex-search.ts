import TCGdex, { Query, type CardResume, type SetResume } from '@tcgdex/sdk';
import type { SuggestionSource } from '@shared/interfaces/search.interface';

interface Clause {
  field: string;
  values: string[];
}
type Parameter = Query['params'][number];

const subtypeSources = {
  stage: 'stages', suffix: 'suffixes', trainerType: 'trainer-types', energyType: 'energy-types',
} as const;

// Keep the q syntax used by the form, card links and existing bookmarks.
function parseSearch(text: string): Clause[] | null {
  const term = /^([\w.]+):(?:"((?:\\.|[^"\\])*)"|([^()"]+?)(?=\s+(?:OR\s|\(|[\w.]+:)|\)|$))/;
  const clauses: Clause[] = [];
  let rest = text.trim();
  while (rest) {
    const grouped = rest.startsWith('(');
    if (grouped) rest = rest.slice(1).trimStart();
    const clause: Clause = { field: '', values: [] };
    for (;;) {
      const match = term.exec(rest);
      if (!match || (clause.field && match[1] !== clause.field)) return null;
      clause.field = match[1];
      clause.values.push(match[2]?.replace(/\\(["\\])/g, '$1') ?? match[3].trim());
      rest = rest.slice(match[0].length).trimStart();
      if (!grouped || !rest.startsWith('OR ')) break;
      rest = rest.slice(3).trimStart();
    }
    if (grouped) {
      if (!rest.startsWith(')')) return null;
      rest = rest.slice(1).trimStart();
    }
    clauses.push(clause);
  }
  return clauses;
}

async function subtypes(sdk: TCGdex) {
  return Promise.all(Object.entries(subtypeSources).map(async ([field, source]) => {
    const values = await sdk.fetch(source);
    if (!values) throw new Error('Unable to load subtypes');
    return { field, values };
  }));
}

export async function suggestions(sdk: TCGdex, source: SuggestionSource, text: string): Promise<string[]> {
  let names: string[];
  if (source === 'cards' || source === 'sets') {
    const query = new Query().contains('name', text + '*').paginate(1, 10);
    const rows = await sdk.fetchWithQuery<{ name: string }[]>([source], query.params);
    if (!rows) throw new Error('Unable to load suggestions');
    names = rows.map(row => row.name);
  } else {
    const options = source === 'subtypes'
      ? (await subtypes(sdk)).flatMap(group => group.values)
      : await sdk.fetch('rarities');
    if (!options) throw new Error('Unable to load suggestions');
    names = options.filter(name => name.toLowerCase().includes(text.toLowerCase()));
  }
  return [...new Set(names)];
}

const fields: Record<string, string> = {
  name: 'name', artist: 'illustrator', rarity: 'rarity', 'set.name': 'set.name',
  hp: 'hp', nationalPokedexNumbers: 'dexId', supertype: 'category', types: 'types',
};

async function alternatives(sdk: TCGdex, { field, values }: Clause): Promise<Parameter[] | null> {
  const first = values[0];
  if (values.some(value => !value || value.includes('|'))) return null;
  if (field === 'subtypes') {
    const normalize = (s: string) => s.replace(/\s/g, '').toLowerCase();
    return (await subtypes(sdk)).flatMap(group => {
      const matches = group.values.filter(name => values.some(value =>
        value.endsWith('*') ? normalize(name).startsWith(normalize(value.slice(0, -1))) : normalize(name) === normalize(value)
      ));
      return matches.length ? [{ key: group.field, value: 'eq:' + matches.join('|') }] : [];
    });
  }
  if (field === 'set.series') {
    const sets = await sdk.fetchWithQuery<SetResume[]>(['sets'], new Query().equal('serie.name', values.join('|')).params);
    if (!sets) throw new Error('Unable to resolve series');
    return sets.length ? [{ key: 'set.id', value: 'eq:' + sets.map(set => set.id).join('|') }] : [];
  }
  if (field === 'weaknesses.type' || field === 'resistances.type') {
    const array = field.split('.')[0];
    const options: Parameter[] = [{ key: array + '.0.type', value: 'eq:' + values.join('|') }];
    // Dot paths address one array element. Include each populated position.
    for (let index = 1; ; index++) {
      const key = array + '.' + index + '.type';
      const sample = await sdk.fetchWithQuery<CardResume[]>(['cards'], new Query().not.isNull(key).paginate(1, 1).params);
      if (!sample) throw new Error('Unable to resolve card types');
      if (!sample.length) return options;
      options.push({ key, value: 'eq:' + values.join('|') });
    }
  }
  if (field === 'retreatCost') {
    return values.length === 1 && first.toLowerCase() === 'colorless' ? [{ key: 'retreat', value: 'gt:0' }] : null;
  }
  if (field === 'legalities.standard' || field === 'legalities.expanded') {
    if (values.length !== 1 || !['Legal', 'Not Legal'].includes(first)) return null;
    return [{ key: field.replace('legalities.', 'legal.'), value: String(first === 'Legal') }];
  }
  if (!Object.hasOwn(fields, field)) return null;
  const key = fields[field];
  const normalized = values.map(value => {
    if (field === 'supertype' || field === 'types') {
      const lower = value.toLowerCase().replace('é', 'e');
      return lower[0].toUpperCase() + lower.slice(1);
    }
    return value;
  });
  if (normalized.some(v => v.endsWith('*'))) {
    return normalized.length === 1 ? [{ key, value: first }] : null;
  }
  return [{ key, value: 'eq:' + normalized.join('|') }];
}

// null means unsupported syntax or filters; [] means a valid search with no matches.
export async function searchQueries(sdk: TCGdex, text: string): Promise<Query[] | null> {
  const clauses = parseSearch(text);
  if (!clauses || new Set(clauses.map(clause => clause.field)).size !== clauses.length) return null;
  let branches: Parameter[][] = [[]];
  for (const clause of clauses) {
    const options = await alternatives(sdk, clause);
    if (!options) return null;
    branches = branches.flatMap(branch => options.map(option => [...branch, option]));
  }
  return branches.map(params => {
    const query = new Query();
    query.params = params;
    return query;
  });
}
