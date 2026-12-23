<?php 


class Rendex{

  public static function startsWith(string $needle, string $haystack): bool {
    return strncmp($haystack, $needle, strlen($needle)) === 0;
  }

  public static function PhpBlade($code) {
    $code = preg_replace("/{{\/\*(.+)\*\/}}/","",$code);
    $code = preg_replace("/{{\?(.+)}}/","<?= @isset($1) ? $1 : '' ?>",$code);
    $code = str_replace("{{","<?= ",$code);
    
    $code = str_replace("}}\n"," ?> \n",$code);
    $code = str_replace("}}"," ?>",$code);

    $code = preg_replace("/@foreach\( *([^\;\ ]+)[; ]+([^\;\ ]+)[; ]+([^\;\ ]+) *\)/","<?php foreach( $1 as $2 => $3){?>",$code);
    $code = preg_replace("/^\s*@else if(.+)/m","<?php } else if $1 { ?>",$code);
    $code = preg_replace("/^\s*@if\((.+)\)/m","<?php if ($1) {?>",$code);
    $code = preg_replace("/@if\((.+)\)/","<?php if ($1) {?>",$code);
    $code = preg_replace("/@elseif(.+)/","<?php } else if $1 {?>",$code);
    $code = preg_replace("/@else if(.+)/","<?php } else if $1 {?>",$code);
    $code = str_replace("@else","<?php } else {?>",$code);
    $code = preg_replace("/^\s*@end(.*)/m","<?php } ?>",$code);

    return $code;
  }



  /*
  private static function GO_DATA($str,$format="String") {
    $response = preg_replace_callback(
      '/\b([a-zA-Z_][a-zA-Z0-9_]*)\[\s*([\'"])(.*?)\2\s*\]/',
      function ($matches) use ($format) {
        return 'get'.$format.'(' . $matches[1] . ',' . '"' . $matches[3] . '"' . ')';
      },
      $str
    );
    $response = str_replace("\$_","DATA",$response);
    return $response;
  }
  */

  public static function GoBlade($code) {
    $output = [];
    $lines = explode("\n", $code);

    


    $stop=0;
    foreach ($lines as $line) {
      $trimmed = trim($line);

      // Skip empty
      if ($trimmed === '') {
        $output[] = '';
        continue;
      }

      // Control structures
      
      if( preg_match("/{{\/\*(.+)\*\/}}/",$trimmed)){
        //pass
        continue;
      }else if ( $trimmed=="<css>"  || $trimmed=="<script>"  || self::startsWith("<rendex",$trimmed) || self::startsWith("<string",$trimmed)) {
        $stop = 1;
        continue;
      }else if ( $trimmed=="</css>" || $trimmed=="</script>" || $trimmed=="</rendex>" || $trimmed=="</string>" ) {
        $stop = 0;
        continue;
      }
      if($stop==0){
        if (preg_match('/@foreach\( *([^\;]+)[; ]+([^\;]+)[; ]+([^\;]+) *\)/', $trimmed, $m)) {
          $output[] = "for {$m[2]}, {$m[3]} := range {$m[1]} {";
        } elseif (preg_match('/@if\s*\((.+)\)/', $trimmed, $m)) {
          $output[] = "if ({$m[1]}) {";
        } elseif (preg_match('/@elseif\s*\((.+)\)/', $trimmed, $m)) {
          $output[] = "} else if ({$m[1]}) {";
        } elseif ($trimmed === '@else') {
          $output[] = "} else {";
        } elseif (strpos($trimmed, '@end') === 0) {
          $output[] = "}";
        }else if (preg_match('/\$\>(.*)/', $trimmed, $m)) {
          $output[] = $m[1];
        } else {
          $parts = preg_split('/({{.*?}})/', $line, -1, PREG_SPLIT_DELIM_CAPTURE);
          foreach ($parts as &$part) {
              if (!preg_match('/{{.*?}}/', $part)) {
                $part = str_replace('"','\"',$part);
              }
          }
          $line = implode('', $parts);
          $line = preg_replace_callback('/{{(.*?)}}/', function($m){
            return '"+' . $m[1] . '+"';
          }, $line);
          $line = trim($line);
          $output[] = "CODE.WriteString(\"$line\\n\")";
        }
      }
    }
    return "\n" . implode("\n", $output) . "\n return CODE.String()";
  }



  public static function JSBlade($code) {
    $output = [];
    $lines = explode("\n", $code);

    $stop=0;
    foreach ($lines as $line) {
      $trimmed = trim($line);

      // Skip empty
      if ($trimmed === '') {
        $output[] = '';
        continue;
      }

      // Control structures
      
      if( preg_match("/{{\/\*(.+)\*\/}}/",$trimmed)){
        //pass
        continue;
      }else if ( $trimmed=="<css>"  || $trimmed=="<script>"  || self::startsWith("<rendex",$trimmed) || self::startsWith("<string",$trimmed)) {
        $stop = 1;
        continue;
      }else if ( $trimmed=="</css>" || $trimmed=="</script>" || $trimmed=="</rendex>" || $trimmed=="</string>" ) {
        $stop = 0;
        continue;
      }
      if($stop==0){
        if (preg_match('/@foreach\( *([^\;]+)[; ]+([^\;]+)[; ]+([^\;]+) *\)/', $trimmed, $m)) {
          $output[] = "for (let [{$m[2]}, {$m[3]}] of Object.entries({$m[1]})) {";
        } elseif (preg_match('/@if\s*\((.+)\)/', $trimmed, $m)) {
          $output[] = "if ({$m[1]}) {";
        } elseif (preg_match('/@elseif\s*\((.+)\)/', $trimmed, $m)) {
          $output[] = "} else if ({$m[1]}) {";
        } elseif ($trimmed === '@else') {
          $output[] = "} else {";
        } elseif (strpos($trimmed, '@end') === 0) {
          $output[] = "}";
        }else if (preg_match('/\$\>(.*)/', $trimmed, $m)) {
          $output[] = $m[1];
        } else {
          // Replace Blade variables with JS template syntax
          $line = preg_replace_callback('/{{\?(.+?)}}/', fn($m) => '${ typeof ' . trim($m[1]) . ' !== "undefined" ? ' . trim($m[1]) . ' : "" }', $line);
          $line = preg_replace_callback('/{{(.*?)}}/', fn($m) => '${ ' . trim($m[1]) . ' }', $line);
          // Escape backticks
          $line = str_replace('`', '\`', $line);
          if(self::startsWith(trim($line),"<")){
            $line = trim($line);
          }
          $output[] = "_ += `$line\\n`;";
        }
      }
    }
    return "let _ = \"\";\n" . implode("\n", $output);
  }



  public static function JSRendex($code,$file) {
    $output = "";
    $lines = explode("\n", $code);

    $func_name = "";
    $func_code = "";
    $stop=0;
    foreach ($lines as $line) {
      $trimmed = trim($line);

      // Skip empty
      if ($trimmed === '') {
        continue;
      }

      // Control structures
      
      if( preg_match("/{{\/\*(.+)\*\/}}/",$trimmed)){
        //pass
        continue;
      }else if ( self::startsWith("<rendex", $trimmed) ) {
        $stop = 1;
        $func_code = "";
        $name =  substr(trim( substr($trimmed,7) ), 0, -1);
        continue;
      }else if ( $trimmed=="</rendex>") {
        $stop = 0;
        foreach(explode(" ",$name) as $n){
          $output .= "\n;// $file -> $n \n". '$Rendex["' . $n . '"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["' . $n . '"];'. "\n" . self::JSBlade($func_code) . ';return _; };'."\n"; 
        }
        continue;
      }
      if($stop==1){
        $func_code .= $line . "\n";
      }
    }
    return $output;
  }


  
  public static function JSScript($code) {
    $output = [];
    $lines = explode("\n", $code);

    $stop=0;
    foreach ($lines as $line) {
      $trimmed = trim($line);

      // Skip empty
      if ($trimmed === '') {
        $output[] = '';
        continue;
      }

      // Control structures
      
      if( preg_match("/{{\/\*(.+)\*\/}}/",$trimmed)){
        //pass
        continue;
      }else if ( $trimmed=="<script>") {
        $stop = 1;
        continue;
      }else if ( $trimmed=="</script>") {
        $stop = 0;
        continue;
      }
      if($stop==1){
        $output[] = $line;
      }
    }
    return implode("\n", $output);
  }
  
  
  public static function CssInPage($code) {
    $output = [];
    $lines = explode("\n", $code);

    $stop=0;
    foreach ($lines as $line) {
      $trimmed = trim($line);

      // Skip empty
      if ($trimmed === '') {
        $output[] = '';
        continue;
      }

      // Control structures
      
      if( preg_match("/{{\/\*(.+)\*\/}}/",$trimmed)){
        //pass
        continue;
      }else if ( $trimmed=="<css>" || $trimmed=="<style css>") {
        $stop = 1;
        continue;
      }else if ( $trimmed=="</css>" || ($trimmed=="</style>" && $stop==1)) {
        $stop = 0;
        continue;
      }
      if($stop==1){
        $output[] = $line;
      }
    }
    return implode("\n", $output);
  }


  
  
  
  public static function StringRendex($code,$file) {
    $output = "";
    $lines = explode("\n", $code);

    $func_name = "";
    $func_code = "";
    $stop=0;
    foreach ($lines as $line) {
      $trimmed = trim($line);

      // Skip empty
      if ($trimmed === '') {
        continue;
      }

      // Control structures
      
      if( preg_match("/{{\/\*(.+)\*\/}}/",$trimmed)){
        //pass
        continue;
      }else if ( self::startsWith("<string", $trimmed) ) {
        $stop = 1;
        $func_code = "";
        $name =  substr(trim( substr($trimmed,7) ), 0, -1);
        continue;
      }else if ( $trimmed=="</string>") {
        $stop = 0;
        $output .= "\n;// $file -> $name \n". '$String["' . $name . '"] = `'. $func_code . '`;'."\n"; 
        continue;
      }
      if($stop==1){
        $func_code .=  str_replace("`", "\\`", $line) . "\n";
      }
    }
    return $output;
  }

  

  public static function endsWith(string $haystack, string $needle): bool {
    $length = strlen($needle);
    if ($length === 0) {
      return true;
    }
    return substr($haystack, -$length) === $needle;
  }

  public static function globRecursive($pattern, $flags = 0) {
    $files = array_filter(glob($pattern, $flags), 'is_file');

    foreach (glob(dirname($pattern) . '/*', GLOB_ONLYDIR | GLOB_NOSORT) as $dir) {
      $files = array_merge(
        $files,
        self::globRecursive($dir . '/' . basename($pattern), $flags)
      );
    }

    return $files;
  }

  public static function bundle($source){
    $libs = self::globRecursive($source."/*");

    // Ayni sira her isletim sisteminde ciksin: PHP glob alt klasorleri
    // GLOB_NOSORT ile gezdigi icin Windows/Linux sirasi farkli olabiliyordu.
    // Ayrica temel CSS dosyalari bilesen <css> bloklarindan once yuklenir.
    $sourceNorm = str_replace('\\', '/', rtrim($source, '/\\'));
    $cssFirst = [
      '!/Standart.css',
      '!/Layout.css',
      '!/theme.css',
      '!/menu.css',
      '!/Scrollbar.css',
      '!/favicon.css',
      '!/markdown.css',
    ];
    $relative = function ($file) use ($sourceNorm) {
      return ltrim(substr(str_replace('\\', '/', $file), strlen($sourceNorm)), '/');
    };
    // Onemli: kok dosyalar (ornek $Data.js -> documenter.then) alt klasorlerden
    // ONCE yuklenmeli. Eski globRecursive davranisi buydu; siralama bunu korur:
    // once temel CSS, sonra dizin derinligi, sonra alfabetik yol.
    $depth = function ($file) use ($relative) {
      return substr_count(str_replace('\\', '/', $relative($file)), '/');
    };
    usort($libs, function ($a, $b) use ($cssFirst, $relative, $depth) {
      $ra = array_search($relative($a), $cssFirst, true);
      $rb = array_search($relative($b), $cssFirst, true);
      $ra = ($ra === false) ? PHP_INT_MAX : $ra;
      $rb = ($rb === false) ? PHP_INT_MAX : $rb;
      if ($ra != $rb) return $ra <=> $rb;
      $da = $depth($a);
      $db = $depth($b);
      if ($da != $db) return $da <=> $db;
      return strcmp(str_replace('\\', '/', $relative($a)), str_replace('\\', '/', $relative($b)));
    });
    $css = "";
    $js  = "";
    $php = 'function length($_){return count($_);};function concat(...$s) { return implode("", $s); }; $Rendex = [];';
    $jsr = 'function substr(str,start,end=null){return str.substr(start,end);};function concat(...s){ return s.join("");};';
    $jsr.= 'function length($_){return $_.length;}; $Rendex = {}; $String={}';
    $go  = "package rendex\nimport \"strings\"\nimport \"log\"\nvar Rendex map[string]func(interface{}) string\n";
    //$go .= "\nfunc getString(DATA map[string]interface{}, key string) string {\n    if val, ok := DATA[key]; ok {\n        if str, ok := val.(string); ok {\n            return str\n        }\n    }\n    return \"\"\n}\n";
    //$go .= "func getList(DATA map[string]interface{}, key string) map[string]map[string]interface{} {\n    result := make(map[string]map[string]interface{})\n    val, ok := DATA[key]\n    if !ok {\n      return result\n    }\n    rawMap, ok := val.(map[string]interface{})\n    if !ok {\n        return result\n    }\n    for k, v := range rawMap {\n        if innerMap, ok := v.(map[string]interface{}); ok {\n            result[k] = innerMap\n        }\n    }\n    return result\n}\n";
    //$go .= "\nfunc getList_(DATA interface{}) []map[string]interface{} {\n    result := []map[string]interface{}{}\n\n    // Try to convert DATA to []interface{}\n    arr, ok := DATA.([]interface{})\n    if !ok {\n        // Not an array → return empty slice\n        return result\n    }\n\n    for _, item := range arr {\n        if m, ok := item.(map[string]interface{}); ok {\n            result = append(result, m)\n        }\n    }\n\n    return result\n}\n";
    $go .= "\nfunc write(values ...interface{}) {\n	originalFlags := log.Flags()\n	log.SetFlags(0)\n	log.Println(values...)\n	log.SetFlags(originalFlags)\n}\n";
    $go .= "\nfunc init() {\n	Rendex = map[string]func(interface{}) string{}\n";
    foreach ($libs as $file) {
      $file = $file;
      $name = pathinfo($file, PATHINFO_FILENAME);
      if (file_exists($file)) {
        $content = file_get_contents($file);
        if (self::endsWith($file, ".css") !== false) {
          $css .= "\n/* $file */\n" . $content . "\n";
        } elseif (self::endsWith($file, ".js") !== false) {
          $js .= "\n;// $file\n" . $content . "\n";
        } elseif (self::endsWith($file, ".go.html") !== false) {
          $go  .= "\n;// $file\n". 'Rendex["' . substr($name, 0, -3). '"] = func(DATA interface{}) string{'."\n".'var CODE strings.Builder' . "\n" . self::GoBlade($content) . '};'; 
        }elseif (self::endsWith($file, ".html") !== false) {
          $php .= "\n;// $file\n". '$Rendex["' . $name . '"] = function($_,$_1=null,$_2=null,$_3=null){?>' . self::PhpBlade($content) . '<?php };'; 
          $jsr .= "\n;// $file\n". '$Rendex["' . $name . '"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["' . $name . '"];'. "\n" . self::JSBlade($content) . ';return _; };'; 
          $jsr .= self::JSRendex($content,$file);
          $js  .= "\n;// $file <script>\n (function(){ let that=\$Rendex['" . $name . "'];\n". self::JSScript($content) ."}).bind(\$Rendex['" . $name . "'])()\n";
          $css .= "\n/* $file <css>*/\n" . self::CssInPage($content). "\n";
          $jsr .= self::StringRendex($content,$file);
        }
      }
    }
    $go .= "}";
    return ["php"=>$php,"jsr"=>$jsr,"css"=>$css,"js"=>$js,"go"=>$go];
  }
}



$bundle = Rendex::bundle(__DIR__."/rendex");
file_put_contents(__DIR__."/build/_views.js",$bundle["jsr"]);
file_put_contents(__DIR__."/build/_scripts.js",$bundle["js"]);
file_put_contents(__DIR__."/build/_styles.css",$bundle["css"]);
file_put_contents(__DIR__."/build/views.go",$bundle["go"]);
