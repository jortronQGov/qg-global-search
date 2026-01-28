import { search_url } from "../utils/constants";
import { search_collection } from "../utils/constants";
import { html, render } from "lit-html";
import { fetchData } from "../utils/fetchData";
import { mainTemplate } from "./main";
import { urlParameterMap } from "../utils/urlParameter";
import { relatedResultsTemplate } from "./related-search";
import { noResultsTemplate } from "./no-results";

export function searchForm() {
  const currUrlParameterMap = urlParameterMap();

  const onSubmit = (e: any) => {
    e.preventDefault();
    const inputValue = (
      document.querySelector(
        ".qg-site-search__component .qg-search-site__input"
      ) as HTMLInputElement
    ).value;
    if (inputValue) {
      const params = new URLSearchParams(location.search);
      const currUrlParameterMap = urlParameterMap();

      let collection = currUrlParameterMap.collection || search_collection;

      // set params
      params.set("scope", currUrlParameterMap.scope);
      params.set("profile", currUrlParameterMap.profile);
      params.set("page", "1");
      params.set("start_rank", "1");
      params.set("collection", collection);

      // push history stack and fetch data
      setTimeout(function () {
        const currInputValue = (
          document.querySelector(
            ".qg-site-search__component .qg-search-site__input"
          ) as HTMLInputElement
        ).value;
        params.set("query", currInputValue);
        history.pushState({}, "", `?${params.toString()}`);
        fetchData(params.toString()).then((data) => {
          const contextualNavigation =
            data?.response?.resultPacket?.contextualNavigation;
          const totalMatching =
            data?.response?.resultPacket?.resultsSummary?.totalMatching;
          if (totalMatching > 0) {
            render(
              mainTemplate(data?.response, currUrlParameterMap),
              document.getElementById(
                "qg-search-results__container"
              ) as HTMLBodyElement
            );
            render(
              relatedResultsTemplate(contextualNavigation),
              document.getElementById("related-search__container")!
            );
          } else {
            render(
              noResultsTemplate("No results found"),
              document.getElementById("qg-search-results__container")!
            );
            render("", document.getElementById("related-search__container")!);
          }
        });
      });
    } else {
      render("", document.getElementById("qg-search-results__container")!);
      render("", document.getElementById("related-search__container")!);
    }
  };

  const suggestionVisibility = (value: boolean) => {
    const suggestionEl = document.querySelector(
      ".qg-site-search__component .qg-search-concierge-help"
    ) as HTMLElement;
    if (suggestionEl != null) {
      suggestionEl.hidden = value;
    }
  };

  const onInputClick = (e: { type: string; key: string }) => {
    if (e.type === "keydown") {
      if (e.key === "Enter") {
        suggestionVisibility(true);
      } else {
        suggestionVisibility(false);
      }
    }
  };

  return html`
    <form action="#" role="search" class="site-search qg-site-search__form qg-site-search__component qg-search-form" novalidate="true">
      <div>
        <!-- QGDS Component: Search input -->
        <div class="qld-search-input px-0">
          <input id="search" name="query" class="form-control qg-search-site__input" type="text" autocomplete="off" aria-label="Search website" data-collection="${currUrlParameterMap.collection || search_collection}"
            data-profile="${currUrlParameterMap.profile || 'qld'}"
            data-numranks="10"
            data-tiers="off"
            data-suggestions="${search_url}/s/suggest.json"
            data-results-url="${search_url}/s/search.json"
            placeholder="Search website"
            value="${currUrlParameterMap.query}"
             @keydown="${onInputClick}" @click="${onInputClick}"
          />
          <button class="btn btn-primary" type="submit" id="search-button" aria-label="Search" @click="${onSubmit}" data-analytics-link-group="qg-search-page-submit">
            <span class="btn-icon" aria-hidden="true"></span>
            <span class="btn-label">Search</span>
          </button>
        </div>
      </div>
    </form>
    <p class="mt-3">Enter your query in the box above to search.</p>`;
}
