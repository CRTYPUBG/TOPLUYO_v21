const $Data = {
    "$favorite": {}
}


const $Base = {
    "$$": [],
    "$": [],
    //"--"  : [],
    //"-"  : [],
}

documenter.emitter($Base)

$Base.find = function (key, attr, val = null) {
    if (attr == null && val != null) {
        return $Base[key].filter(e => e.val == val)
    }
    if (val) {
        return $Base[key].filter(e => e.attr == attr && e.val == val)
    }
    return $Base[key].filter(e => e.attr == attr)
}

$Base.starts = function (key, val) {
    return $Base[key].filter(e => e.val.startsWith(val))
}

$Base.is = function (key, val) {
    return $Base[key].filter(e => e.val == val)
}


$Base.get = function (data, def = null) {
    let keys = data.split(".").filter(e => e.trim() != "");
    data = keys.join(".")
    let _v = $Data
    for (let i = 0; i < keys.length - 1; i++) {
        if (_v == null) return def
        _v = _v[keys[i]]
    }
    if (_v == null) return def
    if (_v[keys[keys.length - 1]] != null) return _v[keys[keys.length - 1]]
    return def
}


$Base.list = function (path) {
    const keys = path.split(".").filter(e => e.trim() !== "");

    function recurse(obj, idx, prefix) {
        if (obj == null) return [];

        const key = keys[idx];
        let results = [];

        if (idx === keys.length - 1) {
            // Last key
            if (key === "_") {
                for (const k in obj) {
                    results.push([prefix + k, obj[k]]);
                }
            } else {
                if (obj[key] !== undefined) {
                    results.push([prefix + key, obj[key]]);
                }
            }
        } else {
            // Not last, go deeper
            if (key === "_") {
                for (const k in obj) {
                    results = results.concat(
                        recurse(obj[k], idx + 1, prefix + k + ".")
                    );
                }
            } else {
                if (obj[key] !== undefined) {
                    results = results.concat(
                        recurse(obj[key], idx + 1, prefix + key + ".")
                    );
                }
            }
        }
        return results;
    }

    return recurse($Data, 0, "");
}


$Base.define = function (data, value) {
    if ($Base.get(data) == null) {

        let keys = data.split(".").filter(e => e.trim() != "");
        data = keys.join(".")
        let _v = $Data
        for (let i = 0; i < keys.length - 1; i++) {
            if (_v[keys[i]] == null) _v[keys[i]] = {}
            _v = _v[keys[i]]
        }
        _v[keys[keys.length - 1]] = {}
        if (value != null) {
            _v[keys[keys.length - 1]] = value
        }
    }
}

$Base._on = []
$Base.on = function (pattern, func) {
    $Base._on.push({ pattern, func })
}

$Base._ondel = []
$Base.ondel = function (pattern, func) {
    $Base._ondel.push({ pattern, func })
}


$Base.match = function (code, pattern = "groups._.$crew._") {
    let regexStr = pattern
        .replace(/\\/g, "\\\\")   // escape backslashes first
        .replace(/\./g, "\\.")     // escape dots
        .replace(/\$/g, "\\$")     // escape $
        .replace(/_/g, "([^\\.]+?)");   // "_" -> capture group

    const regex = new RegExp("^" + regexStr + "$");
    const match = code.match(regex);
    if (!match) return null;
    return match.slice(1);
}

$Base.set = function (data, value, skip = false) {

    let is_temp = data[0] == "#" || data[0] == "="
    let keys = data.split(".").filter(e => e.trim() != "");
    data = keys.join(".")


    let is_new = true

    if (!skip) {
        let _v = $Data
        for (let i = 0; i < keys.length - 1; i++) {
            if (!is_temp) {
                _v = _v[keys[i]]
            } else {
                _v = _v[keys[i]] = _v[keys[i]] || {}
            }
        }
        if (_v[keys[keys.length - 1]] != null) is_new = false
        _v[keys[keys.length - 1]] = value
    }


    for (let { pattern, func } of $Base._on) {
        let params = $Base.match(data, pattern)
        if (params) {
            func(params)
        }
    }


    $Base.starts("$$", data).map(e => {
        e.el.setAttribute(e.attr, e.attr)
    })


    $Base.starts("$", data).map(e => {
        if (value == null) {
            if (e.attr == "del") {
                e.el.remove()
            }
        }
        if (e.attr == "on") {
            (new Function("", e.el.getAttribute("$call") || e.el.getAttribute("base-call"))).call(e.el)
        } else if (e.attr == "on0") {
            (new Function("", e.el.getAttribute("$call0") || e.el.getAttribute("base-call0"))).call(e.el)
        } else if (e.attr == "on1") {
            (new Function("", e.el.getAttribute("$call1") || e.el.getAttribute("base-call1"))).call(e.el)
        } else if (e.attr == "on2") {
            (new Function("", e.el.getAttribute("$call2") || e.el.getAttribute("base-call2"))).call(e.el)
        } else if (e.attr == "on3") {
            (new Function("", e.el.getAttribute("$call3") || e.el.getAttribute("base-call3"))).call(e.el)
        } else if (e.attr == "add") {
            let rendex = e.el.getAttribute("$rendex")
            let parameter = e.el.getAttribute("$parameter") || e.val
            if (!e.val.endsWith(".")) {
                e.el.innerHTML = $Rendex[rendex]($Base.get(e.val), parameter)
            }
        } else if (e.attr == "set") {
            let rendex = e.el.getAttribute("$rendex")
            let parameter = e.el.getAttribute("$parameter") || e.val
            e.el.innerHTML = $Rendex[rendex]($Base.get(e.val), parameter)
        } else if (e.attr == "html") {
            e.el.innerHTML = $Base.get(e.val)
        } else if (e.attr == "visible") {
            e.el.attr("visible", $Base.get(e.val) ? 'true' : 'false')
        } else if (e.attr == "unvisible") {
            e.el.attr("unvisible", $Base.get(e.val) ? 'false' : 'true')
        } else if (e.attr == "rendex" || e.attr == "id" || e.attr == "parameter" || e.attr == "add" || e.attr == "del" || e.attr == "set") {

        } else {
            e.el.setAttribute(e.attr, $Base.get(e.val))
        }
    })

    if (is_new) {
        let dotadd = data.split(".")
        dotadd.pop()
        dotadd = dotadd.join(".") + "."
        $Base.find("$", "add", dotadd).map(e => {
            let rendex = e.el.getAttribute("$rendex")
            let parameter1 = e.el.getAttribute("$add")
            e.el.append(documenter.render($Rendex[rendex](value, parameter1)))
        })
    }

}


$Base.remove = function (data, skip = false) {
    let keys = data.split(".").filter(e => e.trim() != "");
    data = keys.join(".")


    if (!skip) {
        let _v = $Data
        for (let i = 0; i < keys.length - 1; i++) {
            if (_v == null) break
            _v = _v[keys[i]]
        }
        if (_v != null)
            delete _v[keys[keys.length - 1]]
    }


    for (let { pattern, func } of $Base._ondel) {
        let params = $Base.match(data, pattern)
        if (params) {
            func(params)
        }
    }

    $Base.starts("$$", data).map(e => {
        e.el.removeAttribute(e.attr)
    })

    $$("[\\$del='" + data + "']").map(e => e.remove())
    $$("[\\$del0='" + data + "']").map(e => e.remove())
    $$("[\\$on='" + data + "']").map(el => {
        (new Function("", el.getAttribute("$call"))).call(el)
    })
}










documenter.when("*", function () {
    if (this.$$) return
    this.$$ = true
    for (let attr of this.attributes) {
        if (attr.name.startsWith("$$")) {
            let item = { el: this, attr: attr.name.substring(2), val: attr.value }
            $Base.$$.push(item)
            if ($Base.get(item.val, null) != null) item.el.setAttribute(item.attr, item.attr)
        } else if (attr.name.startsWith("$")) {
            if (attr.name == "$call" || attr.name == "$rendex") continue;
            let item = { el: this, attr: attr.name.substring(1), val: attr.value }
            $Base.$.push(item)
        } else if (attr.name.startsWith("base-")) {
            let item = { el: this, attr: attr.name.substring(5), val: attr.value }
            $Base.$.push(item)
        }
    }
})

setInterval(e => {
    for (let i = $Base.$.length - 1; i > -1; i--) {
        if ($Base.$[i].el.isConnected == false) {
            $Base.$.splice(i, 1)
        }
    }
}, 100)