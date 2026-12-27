import { describe, expect, it } from 'vitest';
import type { AttendeeItem } from '../types/registration';
import { iconPath } from './iconPaths';
import {
  REGISTRATION_STATES,
  TRANSITIONS,
  invalidFields,
  isCancellable,
  matches,
  rowAfterAction,
  stateIcon,
  transitionsOf,
} from './registration';

const ada: AttendeeItem = {
  UID: 'uid-ada',
  title: 'Ada Lovelace',
  code: 'PYC26-7KQ3M9XD',
  state: 'registered',
  first_name: 'Ada',
  last_name: 'Lovelace',
  email: 'ada@example.org',
  email_verified: true,
};

describe('the states', () => {
  it('have an icon each, and no two the same', () => {
    const paths = REGISTRATION_STATES.map((state) =>
      iconPath(stateIcon(state)),
    );
    expect(paths.every(Boolean)).toBe(true);
    expect(new Set(paths).size).toBe(4);
  });

  it('can be cancelled until the event', () => {
    expect(REGISTRATION_STATES.filter(isCancellable)).toEqual([
      'pending',
      'registered',
    ]);
  });

  it.each(['waiting', 'constructor'])('do not break on %s', (state) => {
    expect(stateIcon(state)).toBe('');
    expect(transitionsOf(state)).toEqual([]);
    expect(isCancellable(state)).toBe(false);
  });
});

describe('invalidFields', () => {
  const data = {
    first_name: 'Ada',
    last_name: 'Lovelace',
    email: 'ada@example.org',
  };

  it('accepts a complete form', () => {
    expect(invalidFields(data, false)).toEqual([]);
    expect(
      invalidFields({ ...data, email: ' ada@example.org ' }, false),
    ).toEqual([]);
  });

  it('names every field to correct, in the order of the form', () => {
    expect(
      invalidFields({ first_name: ' ', last_name: '', email: '' }, true),
    ).toEqual(['first_name', 'last_name', 'email', 'ticket']);
  });

  it.each(['ada', 'ada@example', '@example.org', 'a da@example.org'])(
    'refuses the address %j',
    (email) => {
      expect(invalidFields({ ...data, email }, false)).toEqual(['email']);
    },
  );

  it('asks for a ticket only when there is a choice', () => {
    expect(invalidFields(data, true)).toEqual(['ticket']);
    expect(invalidFields({ ...data, ticket: 't1' }, true)).toEqual([]);
  });
});

describe('TRANSITIONS', () => {
  it('offers the desk the transitions of each state', () => {
    const offered = REGISTRATION_STATES.map((state) =>
      TRANSITIONS[state].map(({ id, target }) => `${id} > ${target}`),
    );
    expect(offered).toEqual([
      ['confirm > registered', 'cancel > cancelled'],
      ['check_in > attended', 'cancel > cancelled'],
      ['undo_check_in > registered'],
      ['revert > pending'],
    ]);
  });

  it('has one main action, the check-in', () => {
    const main = Object.values(TRANSITIONS)
      .flat()
      .filter(({ primary }) => primary);
    expect(main.map(({ id }) => id)).toEqual(['check_in']);
  });
});

describe('matches', () => {
  it.each(['', '  ', 'ada', 'LOVELACE', 'ada@example', 'pyc26-7kq'])(
    'finds Ada by %j',
    (search) => {
      expect(matches(ada, search)).toBe(true);
    },
  );

  it('leaves out other attendees', () => {
    expect(matches(ada, 'grace')).toBe(false);
  });
});

describe('rowAfterAction', () => {
  const items = [{ UID: 'a' }, { UID: 'b' }, { UID: 'c' }];

  it('stays on the person who is still in the list', () => {
    expect(rowAfterAction(items, 'b', 1)).toBe(1);
    // Somebody else registered in the meantime
    expect(rowAfterAction([{ UID: 'new' }, ...items], 'b', 1)).toBe(2);
  });

  it('goes to who took the place of a person who left the list', () => {
    expect(rowAfterAction(items, 'gone', 1)).toBe(1);
    expect(rowAfterAction(items, 'gone', 3)).toBe(2);
  });

  it('finds no row in an empty list', () => {
    expect(rowAfterAction([], 'gone', 0)).toBe(-1);
  });
});
