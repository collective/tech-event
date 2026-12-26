/** The store of the stories, with the sponsors that both add-ons share. */
import {
  EVENT,
  benefits as allBenefits,
  levels as allLevels,
  singleLevels,
} from '../../../techevent/testing/sponsorMarkup';

const storeOf = (levels: unknown[]) => ({
  content: {
    data: {
      '@components': {
        inherit: {
          'collective.techevent.event_settings': {
            from: { '@id': EVENT },
            data: {},
          },
        },
      },
    },
  },
  sponsors: { benefits: allBenefits, levels, loading: false, error: null },
});

/** The sponsors that both add-ons share, with a logo of every shape. */
export const allSponsorsStore = storeOf(allLevels);

/** The same, with one sponsor in each level. */
export const singleSponsorsStore = storeOf(singleLevels);
