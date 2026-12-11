import React, { useMemo, useState } from 'react'
import { Link } from 'react-router'

import theme from '../../styles/theme'
import { ICmsResponse, CmsResponseParser } from '../../lib/parse/cms/Parser'
import { LandingPageImageParser } from '../../lib/parse/cms/LandingPageImageParser'
import { LandingPageParser } from '../../lib/parse/cms/LandingPageParser'
import { UnitCode } from '../../config/cms'
import StyledHeroImageSection from '../../styles/features/landing/HeroImageSection'
import useResizeableWindow from '../../lib/hooks/useResizeableWindow'
import { pushClientEvent } from '../../lib/pushClientEvent'

import WhatIsLux from './WhatIsLux'

interface IProps {
  imagesData: ICmsResponse
  landingPageData: ICmsResponse
  unit: UnitCode
}

const HeroImageSection: React.FC<IProps> = ({
  imagesData,
  landingPageData,
  unit,
}) => {
  const imageData = useMemo(() => {
    const parser = new CmsResponseParser(imagesData)
    const content = parser.getLandingPageImages()
    return new LandingPageImageParser(content).getHeroImage(unit)
  }, [imagesData, unit])
  const whatIsLuxText = new LandingPageParser(
    new CmsResponseParser(landingPageData).getLandingPage(),
  ).getWhatIsLux()
  const [isMobile, setIsMobile] = useState<boolean>(
    window.innerWidth < theme.breakpoints.md,
  )
  useResizeableWindow(setIsMobile)

  return (
    <StyledHeroImageSection className="hero">
      {imageData && (
        <React.Fragment>
          <WhatIsLux whatIsLuxText={whatIsLuxText} />
          <div
            className="hero-image-container"
            data-testid="hero-image-container"
          >
            <Link
              to={imageData.recordUrl}
              onClick={() =>
                pushClientEvent('Entity Link', 'Selected', 'Hero Image Link')
              }
            >
              <img alt={imageData.altText} src={imageData.url} />
            </Link>
          </div>
          {imageData.caption && (
            <div className="captionDiv">
              <div className="caption">
                <Link
                  to={imageData.recordUrl}
                  onClick={() =>
                    pushClientEvent(
                      'Entity Link',
                      'Selected',
                      'Hero Image Link',
                    )
                  }
                  data-testid="hero-image-caption-link"
                >
                  {imageData.caption.length > (isMobile ? 40 : 100)
                    ? `${imageData.caption.slice(0, isMobile ? 40 : 100)}...`
                    : imageData.caption}
                </Link>
              </div>
            </div>
          )}
        </React.Fragment>
      )}
    </StyledHeroImageSection>
  )
}

export default HeroImageSection
