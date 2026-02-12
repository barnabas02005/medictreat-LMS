// Get template div
// Get the data-source attr of the div, clone the div(via the length of the result returned via the api(data-source))
// If when traversing the element of the children of the initial element(the parent), data-source is found, also get the data from the PHP endpoint, so now the children or that element has has to both the data retuend from this new api enpoint, or the parent initial api endpoint
// Api enpoint can have query attached to the url as parameters (e.g, /api/users.php?fullname=james kola&email=jameskola@gmail.com), the api enpoint should be proplery encoded and transform to something safe like (e.g, /api/users.php?fullname=james%20kola&email=jameskola@gmail.com)
// if the element, both the parent or the children has a data-(attribute) that has a key fro the json data api enpoint returned, also treat it like the data-bind is treat, get the value of that key and insert it into the div, if the value of the data-(attribute) or data-bind is not available tin the api enpoint data, insert 'undefined key' instead.
// skeleton loaders should be removed, just before the data is inserted(data-bind, or data-(attribute, with a key to the data))
