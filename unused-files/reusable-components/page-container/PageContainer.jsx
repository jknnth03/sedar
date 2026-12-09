import PropTypes from "prop-types";
import "./PageContainer.scss";

/**
 * Page frame (Aurora Store style): a navy header bar with the title, an
 * optional title action (Add button) and the right-side actions (archived,
 * search, filter); optional tabs under it; the body; and pagination at the
 * bottom.
 */
const PageContainer = ({
  title,
  titleIcon,
  subtitle,
  titleAction,
  actions,
  tabs,
  children,
  pagination,
  className = "",
}) => (
  <div className={`page-container${className ? ` ${className}` : ""}`}>
    {(title || actions) && (
      <div className="page-container__header">
        {title && (
          <div className="page-container__header-left">
            <h1 className="page-container__title">
              {titleIcon && (
                <span className="page-container__title-icon">{titleIcon}</span>
              )}
              <span className="page-container__title-text">{title}</span>
            </h1>
            {subtitle && <p className="page-container__subtitle">{subtitle}</p>}
            {titleAction}
          </div>
        )}
        {actions && <div className="page-container__actions">{actions}</div>}
      </div>
    )}

    {tabs && <div className="page-container__tabs">{tabs}</div>}

    <div className="page-container__body">{children}</div>

    {pagination && (
      <div className="page-container__pagination">{pagination}</div>
    )}
  </div>
);

PageContainer.propTypes = {
  title: PropTypes.node,
  titleIcon: PropTypes.node,
  subtitle: PropTypes.node,
  titleAction: PropTypes.node,
  actions: PropTypes.node,
  tabs: PropTypes.node,
  children: PropTypes.node,
  pagination: PropTypes.node,
  className: PropTypes.string,
};

export default PageContainer;
