import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PresenterCategories } from './PresenterCategories';

describe('PresenterCategories', () => {
  it('shows the translated name of a known token, and the title of a term', () => {
    const { container } = render(
      <PresenterCategories
        categories={[
          { token: 'speaker', title: 'Speaker' },
          'pf-member',
          { token: 'keynote-speaker', title: 'Opening keynote' },
        ]}
      />,
    );
    const labels = container.querySelectorAll('ul.presenter-labels > li');
    expect(labels).toHaveLength(3);
    expect(labels[0]).toHaveTextContent('Speaker');
    expect(labels[0]).toHaveClass('presenterCategory', 'speaker');
    expect(labels[1]).toHaveTextContent('Plone Foundation Member');
    expect(labels[2]).toHaveTextContent('Opening keynote');
  });

  it('shows an unknown token as it is', () => {
    render(<PresenterCategories categories={['mentor']} />);
    expect(screen.getByText('mentor')).toBeInTheDocument();
  });

  it('does not take a name from the properties of Object', () => {
    render(<PresenterCategories categories={['constructor']} />);
    expect(screen.getByText('constructor')).toBeInTheDocument();
  });

  it('shows nothing without categories', () => {
    const { container } = render(<PresenterCategories categories={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
