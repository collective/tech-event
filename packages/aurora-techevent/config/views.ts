import type { ConfigType } from '@plone/registry';
import { AttendeeView } from '../components/Attendee/AttendeeView';
import { LightningTalksView } from '../components/Views/LightningTalksView';
import { PresenterView } from '../components/Views/PresenterView';
import { SessionView } from '../components/Views/SessionView';
import { SlotView } from '../components/Views/SlotView';
import { SponsorView } from '../components/Views/SponsorView';

/**
 * The content views of the tech event: the same content types as the Volto
 * add-on shows with its views, and the same views for each of them.
 *
 * @param config The Plone registry configuration of the app.
 * @returns The same configuration, with the views installed.
 */
export default function install(config: ConfigType) {
  config.views.contentTypesViews = {
    ...config.views.contentTypesViews,
    Attendee: AttendeeView,
    Break: SlotView,
    Keynote: SessionView,
    LightningTalks: LightningTalksView,
    Meeting: SlotView,
    OpenSpace: SessionView,
    Presenter: PresenterView,
    Slot: SlotView,
    Sponsor: SponsorView,
    Talk: SessionView,
    Training: SessionView,
  };
  return config;
}
