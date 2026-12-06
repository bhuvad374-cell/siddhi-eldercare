// Country-code picker for phone fields.
// Upgrades every ".phone-input-group" (a .phone-prefix span + a tel input) into
// a searchable country dropdown. The submitted value is "<dial code> <number>"
// (e.g. "+44 7911 123456") under the field's original name, so form handlers
// need no changes. Default country: India.

(function () {
  // ISO|Name|Dial code (digits only). Sorted by name at runtime.
  const RAW = [
    'AF|Afghanistan|93','AL|Albania|355','DZ|Algeria|213','AS|American Samoa|1684','AD|Andorra|376',
    'AO|Angola|244','AI|Anguilla|1264','AG|Antigua and Barbuda|1268','AR|Argentina|54','AM|Armenia|374',
    'AW|Aruba|297','AU|Australia|61','AT|Austria|43','AZ|Azerbaijan|994','BS|Bahamas|1242',
    'BH|Bahrain|973','BD|Bangladesh|880','BB|Barbados|1246','BY|Belarus|375','BE|Belgium|32',
    'BZ|Belize|501','BJ|Benin|229','BM|Bermuda|1441','BT|Bhutan|975','BO|Bolivia|591',
    'BA|Bosnia and Herzegovina|387','BW|Botswana|267','BR|Brazil|55','IO|British Indian Ocean Territory|246',
    'VG|British Virgin Islands|1284','BN|Brunei|673','BG|Bulgaria|359','BF|Burkina Faso|226','BI|Burundi|257',
    'KH|Cambodia|855','CM|Cameroon|237','CA|Canada|1','CV|Cape Verde|238','KY|Cayman Islands|1345',
    'CF|Central African Republic|236','TD|Chad|235','CL|Chile|56','CN|China|86','CX|Christmas Island|61',
    'CC|Cocos Islands|61','CO|Colombia|57','KM|Comoros|269','CG|Congo|242','CD|Congo (DRC)|243',
    'CK|Cook Islands|682','CR|Costa Rica|506','CI|Cote d\'Ivoire|225','HR|Croatia|385','CU|Cuba|53',
    'CW|Curacao|599','CY|Cyprus|357','CZ|Czech Republic|420','DK|Denmark|45','DJ|Djibouti|253',
    'DM|Dominica|1767','DO|Dominican Republic|1809','EC|Ecuador|593','EG|Egypt|20','SV|El Salvador|503',
    'GQ|Equatorial Guinea|240','ER|Eritrea|291','EE|Estonia|372','SZ|Eswatini|268','ET|Ethiopia|251',
    'FK|Falkland Islands|500','FO|Faroe Islands|298','FJ|Fiji|679','FI|Finland|358','FR|France|33',
    'GF|French Guiana|594','PF|French Polynesia|689','GA|Gabon|241','GM|Gambia|220','GE|Georgia|995',
    'DE|Germany|49','GH|Ghana|233','GI|Gibraltar|350','GR|Greece|30','GL|Greenland|299',
    'GD|Grenada|1473','GP|Guadeloupe|590','GU|Guam|1671','GT|Guatemala|502','GG|Guernsey|44',
    'GN|Guinea|224','GW|Guinea-Bissau|245','GY|Guyana|592','HT|Haiti|509','HN|Honduras|504',
    'HK|Hong Kong|852','HU|Hungary|36','IS|Iceland|354','IN|India|91','ID|Indonesia|62',
    'IR|Iran|98','IQ|Iraq|964','IE|Ireland|353','IM|Isle of Man|44','IL|Israel|972',
    'IT|Italy|39','JM|Jamaica|1876','JP|Japan|81','JE|Jersey|44','JO|Jordan|962',
    'KZ|Kazakhstan|7','KE|Kenya|254','KI|Kiribati|686','XK|Kosovo|383','KW|Kuwait|965',
    'KG|Kyrgyzstan|996','LA|Laos|856','LV|Latvia|371','LB|Lebanon|961','LS|Lesotho|266',
    'LR|Liberia|231','LY|Libya|218','LI|Liechtenstein|423','LT|Lithuania|370','LU|Luxembourg|352',
    'MO|Macau|853','MG|Madagascar|261','MW|Malawi|265','MY|Malaysia|60','MV|Maldives|960',
    'ML|Mali|223','MT|Malta|356','MH|Marshall Islands|692','MQ|Martinique|596','MR|Mauritania|222',
    'MU|Mauritius|230','YT|Mayotte|262','MX|Mexico|52','FM|Micronesia|691','MD|Moldova|373',
    'MC|Monaco|377','MN|Mongolia|976','ME|Montenegro|382','MS|Montserrat|1664','MA|Morocco|212',
    'MZ|Mozambique|258','MM|Myanmar|95','NA|Namibia|264','NR|Nauru|674','NP|Nepal|977',
    'NL|Netherlands|31','NC|New Caledonia|687','NZ|New Zealand|64','NI|Nicaragua|505','NE|Niger|227',
    'NG|Nigeria|234','NU|Niue|683','NF|Norfolk Island|672','KP|North Korea|850','MK|North Macedonia|389',
    'MP|Northern Mariana Islands|1670','NO|Norway|47','OM|Oman|968','PK|Pakistan|92','PW|Palau|680',
    'PS|Palestine|970','PA|Panama|507','PG|Papua New Guinea|675','PY|Paraguay|595','PE|Peru|51',
    'PH|Philippines|63','PL|Poland|48','PT|Portugal|351','PR|Puerto Rico|1787','QA|Qatar|974',
    'RE|Reunion|262','RO|Romania|40','RU|Russia|7','RW|Rwanda|250','BL|Saint Barthelemy|590',
    'SH|Saint Helena|290','KN|Saint Kitts and Nevis|1869','LC|Saint Lucia|1758','MF|Saint Martin|590',
    'PM|Saint Pierre and Miquelon|508','VC|Saint Vincent and the Grenadines|1784','WS|Samoa|685',
    'SM|San Marino|378','ST|Sao Tome and Principe|239','SA|Saudi Arabia|966','SN|Senegal|221',
    'RS|Serbia|381','SC|Seychelles|248','SL|Sierra Leone|232','SG|Singapore|65','SX|Sint Maarten|1721',
    'SK|Slovakia|421','SI|Slovenia|386','SB|Solomon Islands|677','SO|Somalia|252','ZA|South Africa|27',
    'KR|South Korea|82','SS|South Sudan|211','ES|Spain|34','LK|Sri Lanka|94','SD|Sudan|249',
    'SR|Suriname|597','SE|Sweden|46','CH|Switzerland|41','SY|Syria|963','TW|Taiwan|886',
    'TJ|Tajikistan|992','TZ|Tanzania|255','TH|Thailand|66','TL|Timor-Leste|670','TG|Togo|228',
    'TK|Tokelau|690','TO|Tonga|676','TT|Trinidad and Tobago|1868','TN|Tunisia|216','TR|Turkey|90',
    'TM|Turkmenistan|993','TC|Turks and Caicos Islands|1649','TV|Tuvalu|688','VI|U.S. Virgin Islands|1340',
    'UG|Uganda|256','UA|Ukraine|380','AE|United Arab Emirates|971','GB|United Kingdom|44',
    'US|United States|1','UY|Uruguay|598','UZ|Uzbekistan|998','VU|Vanuatu|678','VA|Vatican City|379',
    'VE|Venezuela|58','VN|Vietnam|84','WF|Wallis and Futuna|681','EH|Western Sahara|212',
    'YE|Yemen|967','ZM|Zambia|260','ZW|Zimbabwe|263','AX|Aland Islands|358'
  ];

  const DEFAULT_ISO = 'IN';

  const COUNTRIES = RAW.map(function (r) {
    const p = r.split('|');
    return { iso: p[0], name: p[1], dial: p[2] };
  }).sort(function (a, b) { return a.name.localeCompare(b.name); });

  function flag(iso) {
    // Regional-indicator letters -> flag emoji (shows as letters on some Windows browsers).
    return String.fromCodePoint.apply(null, iso.split('').map(function (c) {
      return 0x1f1e6 + c.charCodeAt(0) - 65;
    }));
  }

  function esc(s) {
    return s.replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // Only one dropdown list exists at a time; it lives on <body> so the modal's
  // overflow/scroll container can never clip it.
  let openState = null;

  function closeList() {
    if (!openState) return;
    openState.list.remove();
    openState.btn.setAttribute('aria-expanded', 'false');
    document.removeEventListener('mousedown', openState.onDoc, true);
    document.removeEventListener('keydown', openState.onKey, true);
    window.removeEventListener('resize', closeList);
    window.removeEventListener('scroll', openState.onScroll, true);
    openState = null;
  }

  function enhance(group) {
    if (group.dataset.ccReady) return;
    const input = group.querySelector('input[type="tel"]');
    if (!input) return;
    group.dataset.ccReady = '1';

    const prefix = group.querySelector('.phone-prefix');
    let current = COUNTRIES.find(function (c) { return c.iso === DEFAULT_ISO; });

    // Button that replaces the static "+91" span.
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'phone-cc-btn';
    btn.setAttribute('aria-haspopup', 'listbox');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', 'Select country code');
    if (prefix) prefix.replaceWith(btn); else group.insertBefore(btn, input);

    // Hidden field carries "<code> <number>" under the original field name.
    const hidden = document.createElement('input');
    hidden.type = 'hidden';
    hidden.name = input.name;
    input.removeAttribute('name');
    group.appendChild(hidden);

    // Visible placeholder should not repeat a country code.
    if (/^\s*\+/.test(input.placeholder)) input.placeholder = '98765 43210';
    input.setAttribute('inputmode', 'tel');
    input.setAttribute('autocomplete', 'tel-national');

    function sync() {
      const num = input.value.trim();
      hidden.value = num ? '+' + current.dial + ' ' + num : '';
    }

    function render() {
      btn.innerHTML = '<span class="phone-cc-flag">' + flag(current.iso) + '</span>' +
        '<span class="phone-cc-dial">+' + current.dial + '</span>' +
        '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
        '<path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      sync();
    }

    function choose(c) {
      current = c;
      render();
      closeList();
      input.focus();
    }

    function openList() {
      closeList();
      const list = document.createElement('div');
      list.className = 'phone-cc-list';
      list.innerHTML =
        '<input type="text" class="phone-cc-search" placeholder="Search country or code" aria-label="Search country" autocomplete="off">' +
        '<ul role="listbox"></ul>';
      document.body.appendChild(list);

      const ul = list.querySelector('ul');
      const search = list.querySelector('.phone-cc-search');

      function fill(q) {
        q = q.trim().toLowerCase().replace(/^\+/, '');
        const items = COUNTRIES.filter(function (c) {
          return !q || c.name.toLowerCase().indexOf(q) !== -1 ||
            c.dial.indexOf(q) === 0 || c.iso.toLowerCase() === q;
        });
        ul.innerHTML = items.length ? items.map(function (c) {
          return '<li role="option" data-iso="' + c.iso + '"' +
            (c.iso === current.iso ? ' aria-selected="true"' : '') + '>' +
            '<span class="phone-cc-flag">' + flag(c.iso) + '</span>' +
            '<span class="phone-cc-name">' + esc(c.name) + '</span>' +
            '<span class="phone-cc-dial">+' + c.dial + '</span></li>';
        }).join('') : '<li class="phone-cc-empty">No match</li>';
      }
      fill('');

      // Position under the group; flip above if there is no room below.
      const r = group.getBoundingClientRect();
      const width = Math.min(Math.max(r.width, 260), window.innerWidth - 16);
      const left = Math.max(8, Math.min(r.left, window.innerWidth - width - 8));
      list.style.width = width + 'px';
      list.style.left = left + 'px';
      const below = window.innerHeight - r.bottom;
      if (below < 300 && r.top > below) {
        list.style.bottom = (window.innerHeight - r.top + 6) + 'px';
        ul.style.maxHeight = Math.max(120, Math.min(220, r.top - 70)) + 'px';
      } else {
        list.style.top = (r.bottom + 6) + 'px';
        ul.style.maxHeight = Math.max(120, Math.min(220, below - 70)) + 'px';
      }

      search.addEventListener('input', function () { fill(search.value); });
      ul.addEventListener('click', function (e) {
        const li = e.target.closest('li[data-iso]');
        if (!li) return;
        choose(COUNTRIES.find(function (c) { return c.iso === li.dataset.iso; }));
      });
      search.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          const first = ul.querySelector('li[data-iso]');
          if (first) first.click();
        }
      });

      openState = {
        list: list,
        btn: btn,
        onDoc: function (e) {
          if (!list.contains(e.target) && !btn.contains(e.target)) closeList();
        },
        onKey: function (e) {
          if (e.key === 'Escape') {
            e.stopPropagation(); // don't also close the modal behind it
            closeList();
            btn.focus();
          }
        },
        onScroll: function (e) {
          if (!list.contains(e.target)) closeList();
        }
      };
      document.addEventListener('mousedown', openState.onDoc, true);
      document.addEventListener('keydown', openState.onKey, true);
      window.addEventListener('resize', closeList);
      window.addEventListener('scroll', openState.onScroll, true);
      btn.setAttribute('aria-expanded', 'true');

      const sel = ul.querySelector('[aria-selected="true"]');
      if (sel) ul.scrollTop = sel.offsetTop - 60;
      search.focus();
    }

    btn.addEventListener('click', function () {
      if (openState && openState.btn === btn) closeList(); else openList();
    });
    input.addEventListener('input', sync);

    // Forms reset after success/new open: keep hidden value in step.
    const form = group.closest('form');
    if (form) form.addEventListener('reset', function () {
      current = COUNTRIES.find(function (c) { return c.iso === DEFAULT_ISO; });
      setTimeout(render, 0);
    });

    render();
  }

  function init() {
    document.querySelectorAll('.phone-input-group').forEach(enhance);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
