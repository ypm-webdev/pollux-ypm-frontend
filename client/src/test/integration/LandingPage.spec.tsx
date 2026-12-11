import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import React from 'react'
import { MemoryRouter } from 'react-router'
import { vi } from 'vitest'

import { UnitCode } from '../../config/cms'
import HeroImageSection from '../../features/landing/HeroImageSection'
import {
  langingPageCmsResponse,
  landingPageImageCmsResponse,
} from '../data/landingPageCmsResponse'
import { setMockLocation } from '../utils/mockUseLocation'

import AppRender from './utils/AppRender'
import cmsMockApi from './utils/cmsMockApi'
import statsMockApi from './utils/statsMockApi'
import eventTrackingMock from './utils/eventTrackingMock'

it('renders the hero image and CMS text, and updates when image data changes', () => {
  const first = landingPageImageCmsResponse.data[0]
  const second = landingPageImageCmsResponse.data[1]
  const { rerender } = render(
    <MemoryRouter>
      <HeroImageSection
        imagesData={{ data: [first] }}
        landingPageData={langingPageCmsResponse}
        unit={UnitCode.YPM}
      />
    </MemoryRouter>,
  )

  expect(screen.getByTestId('marketing-paragraph')).toHaveTextContent('What is LUX?')
  expect(screen.getByRole('img')).toHaveAttribute('src', first.attributes.field_iiif_image.uri)

  rerender(
    <MemoryRouter>
      <HeroImageSection
        imagesData={{ data: [second] }}
        landingPageData={langingPageCmsResponse}
        unit={UnitCode.YPM}
      />
    </MemoryRouter>,
  )
  expect(screen.getByRole('img')).toHaveAttribute('src', second.attributes.field_iiif_image.uri)
})

describe('Landing page', () => {
  const page = '/'

  beforeAll(() => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: false,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
      onchange: null,
    }))
  })

  beforeEach(async () => {
    cmsMockApi()
    statsMockApi()
    eventTrackingMock()
    setMockLocation({ pathname: page })
  })

  describe('Search bar', () => {
    it('renders', async () => {
      render(<AppRender route={page} />)

      const searchBar = await screen.findByTestId(
        'landing-page-search-container-simple-search-form',
      )
      expect(searchBar).toBeInTheDocument()
    })

    it('renders a disabled search button if text is invalid', async () => {
      render(<AppRender route={page} />)

      const input = await screen.findByTestId(
        'landing-page-search-container-search-submit-input',
      )
      // type invalid data
      await act(async () => {
        fireEvent.change(input, { target: { value: '    ' } })
      })

      // get the search button
      const button = screen.getByTestId(
        'landing-page-search-container-search-submit-button',
      )
      expect(button).toBeDisabled()
    })

    it('renders a enabled search button if text is valid', async () => {
      render(<AppRender route={page} />)

      const input = await screen.findByTestId(
        'landing-page-search-container-search-submit-input',
      )
      // type valid data
      await act(async () => {
        fireEvent.change(input, { target: { value: 'andy warhol' } })
      })
      // get the search button
      const button = screen.getByTestId(
        'landing-page-search-container-search-submit-button',
      )
      expect(button).toBeEnabled()
    })

    it('renders an error message if the text input fails translating', async () => {
      render(<AppRender route={page} />)

      const input = await screen.findByTestId(
        'landing-page-search-container-search-submit-input',
      )
      // type invalid string for translation
      await act(async () => {
        fireEvent.change(input, {
          target: { value: '{ name: "andy warhol"' },
        })
      })

      // get the search button
      const button = screen.getByTestId(
        'landing-page-search-container-search-submit-button',
      )
      await act(async () => {
        fireEvent.click(button)
      })

      await screen.findByText(/Invalid search string detected/)
      const alert = screen.getByTestId('search-error-message')
      expect(alert).toBeInTheDocument()
    })

    it('renders the advanced search link', async () => {
      render(<AppRender route={page} />)

      const link = await screen.findByRole('link', { name: 'Advanced Search' })
      const url = new URL(link.getAttribute('href')!, window.location.origin)
      expect(url.pathname).toBe('/view/results/objects')
      expect(url.searchParams.get('searchType')).toBe('advanced')
    })
  })

  describe('What Is LUX', () => {
    it('renders', async () => {
      render(<AppRender route={page} />)

      const section = await screen.findByTestId('marketing-paragraph')
      expect(section).toBeInTheDocument()
    })

    it('renders What is LUX section hero image', async () => {
      render(<AppRender route={page} />)

      const container = await screen.findByTestId('hero-image-container')
      expect(container).toBeInTheDocument()
    })

    it('renders What is LUX section collection link', async () => {
      render(<AppRender route={page} />)

      const link = await screen.findByTestId('hero-image-caption-link')
      expect(link).toBeInTheDocument()
    })
  })

  describe('Featured collections', () => {
    it('renders', async () => {
      render(<AppRender route={page} />)

      const collections = await screen.findByTestId('featured-collections-container')
      expect(collections).toBeInTheDocument()
    })
  })

  describe('More About LUX', () => {
    it('renders', async () => {
      render(<AppRender route={page} />)

      const about = await screen.findByTestId('more-about-lux-container')
      expect(about).toBeInTheDocument()
    })
  })

  describe('Whats in LUX', () => {
    it('renders', async () => {
      render(<AppRender route={page} />)

      const section = await screen.findByTestId('whats-in-lux-container')
      expect(section).toBeInTheDocument()
    })
  })

  describe('additional information', () => {
    it('renders', async () => {
      render(<AppRender route={page} />)

      const descriptor = await screen.findByTestId('footer-blocks-section')
      expect(descriptor).toBeInTheDocument()
    })

    it('renders the footer', async () => {
      render(<AppRender route={page} />)

      const footer = await screen.findByTestId('lux-footer')
      expect(footer).toBeInTheDocument()
    })

    it('renders the collections policies link', async () => {
      render(<AppRender route={page} />)

      const link = await screen.findByRole('link', { name: 'Collections Policies' })
      expect(link).toHaveAttribute(
        'href',
        'https://peabody.yale.edu/about/collections-policies',
      )
    })
  })

  afterEach(cleanup)
  afterAll(() => vi.unstubAllGlobals())
})
