import React from 'react';
import cx from 'classnames';
import { Container } from '@plone/components';
import Schedule from '@plone-collective/volto-techevent/components/Schedule/Schedule';
import type { BlockViewProps } from '@plone/types';
import type { DaySchedule } from '@plone-collective/techevent/types/schedule';

interface ScheduleViewProps extends BlockViewProps {
  items?: DaySchedule[];
}

const View: React.FC<ScheduleViewProps> = ({
  data,
  items,
  className,
  style,
}) => {
  const title = data.title as string | undefined;
  return (
    <Container
      className={cx('block schedule techevent', className)}
      style={style}
    >
      {title && <Container className="title">{title}</Container>}
      <Schedule
        filterByDay={data.filterByDay as string[] | undefined}
        displayDayIndex={Boolean(data.displayDayIndex)}
        showPresenterPicture={Boolean(data.showPresenterPicture)}
        showPresenterDescription={Boolean(data.showPresenterDescription)}
        items={items}
      />
    </Container>
  );
};

export default View;
